package dev.jobdragon.contests;

import java.net.URI;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import dev.jobdragon.common.text.TextNormalizer;
import dev.jobdragon.contests.ContestDtos.ContestKind;

/**
 * Separa, entre os links de uma página, os que parecem oportunidade aberta do tipo da fonte. A página é conteúdo de
 * terceiros: os padrões têm repetição limitada e só saem endereços http e https.
 */
final class OpportunityLinks {

    record Link(String url, String title) {
    }

    private static final int MAX_URL = 500;
    private static final int MAX_TITLE = 300;
    private static final int MAX_OPEN_TAG = 1000;
    private static final int MAX_BODY = 600;
    private static final Pattern ANCHOR_START = Pattern.compile("(?i)<a\\s");
    private static final Pattern ANCHOR_END = Pattern.compile("(?i)</a\\s{0,20}>");
    private static final Pattern HREF = Pattern.compile("(?i)(?:^|\\s)href\\s{0,20}=\\s{0,20}[\"']([^\"'<>]{1,500})[\"']");
    private static final Pattern YEAR = Pattern.compile("\\b20\\d{2}\\b");
    private static final Pattern TAG = Pattern.compile("<[^>]{0,500}>");
    private static final Pattern CLOSED = Pattern.compile("encerrad|resultado|gabarito|homologa|cancelad|closed|ended");
    private static final Map<ContestKind, Pattern> KINDS = Map.of(
            ContestKind.CONCURSO, Pattern.compile("concurso|edital|processo seletivo|selecao publica|inscric"),
            ContestKind.HACKATHON, Pattern.compile("hackathon|hackaton|datathon|maratona|desafio|challenge"),
            ContestKind.BOOTCAMP, Pattern.compile("bootcamp|formacao|capacitacao|curso"),
            ContestKind.TRAINEE, Pattern.compile("trainee|estagi|intern"),
            ContestKind.PROGRAMA, Pattern.compile("programa|bolsa|residencia|fellowship|mentoria"));
    private static final Map<String, Pattern> AREAS = Map.of(
            "TI", Pattern.compile("\\bti\\b|tecnologia da informacao|software|desenvolv|program(ador|acao)|\\bdados\\b|\\bdata\\b|\\bia\\b|\\bai\\b|ciberseg|seguranca da informacao|cloud|devops|informatica|computacao"),
            "TEL", Pattern.compile("telecom|eletronic"),
            "ADM", Pattern.compile("administra|recursos humanos|contabil|financeir|logistica"),
            "EDU", Pattern.compile("professor|docente|pedagog|magisterio"),
            "SAUDE", Pattern.compile("saude|medic[oa]\\b|enferm|farmac|fisioterap|hospital"),
            "VET", Pattern.compile("veterinar|zootec"));

    private OpportunityLinks() {
    }

    static Set<String> topAreas(List<String> codes) {
        Set<String> top = new LinkedHashSet<>();
        for (String code : codes) {
            top.add(code.split("\\.", 2)[0]);
        }
        return top;
    }

    static List<Link> find(URI base, String html, ContestKind kind, Set<String> areas, int currentYear) {
        Map<String, Link> links = new LinkedHashMap<>();
        for (Anchor anchor : anchors(html)) {
            String title = TAG.matcher(anchor.body()).replaceAll(" ").replace("&nbsp;", " ").replace("&amp;", "&")
                    .replaceAll("\\s+", " ").strip();
            String text = TextNormalizer.normalize(title);
            if (title.length() < 12 || !KINDS.get(kind).matcher(text).find() || CLOSED.matcher(text).find()
                    || !inArea(text, areas) || onlyPastYears(text, currentYear)) {
                continue;
            }
            String url = absolute(base, anchor.href());
            if (url != null) {
                links.putIfAbsent(url, new Link(url, title.length() > MAX_TITLE ? title.substring(0, MAX_TITLE) : title));
            }
        }
        return new ArrayList<>(links.values());
    }

    /** Título que só cita anos passados é de edição antiga. */
    private static boolean onlyPastYears(String text, int currentYear) {
        Matcher years = YEAR.matcher(text);
        boolean past = false;
        while (years.find()) {
            if (Integer.parseInt(years.group()) >= currentYear) {
                return false;
            }
            past = true;
        }
        return past;
    }

    private record Anchor(String href, String body) {
    }

    /** Lê cada link numa janela de tamanho fixo: o custo cresce linearmente, mesmo com HTML malformado de propósito. */
    private static List<Anchor> anchors(String html) {
        List<Anchor> anchors = new ArrayList<>();
        Matcher start = ANCHOR_START.matcher(html);
        while (start.find()) {
            String head = html.substring(start.end(), Math.min(html.length(), start.end() + MAX_OPEN_TAG));
            int close = head.indexOf('>');
            if (close < 0) {
                continue;
            }
            Matcher href = HREF.matcher(head.substring(0, close));
            if (!href.find()) {
                continue;
            }
            int from = start.end() + close + 1;
            String rest = html.substring(from, Math.min(html.length(), from + MAX_BODY));
            Matcher end = ANCHOR_END.matcher(rest);
            if (end.find()) {
                anchors.add(new Anchor(href.group(1), rest.substring(0, end.start())));
            }
        }
        return anchors;
    }

    /** Só descarta o que claramente é de outra área: sem área reconhecível no título, a pessoa decide. */
    private static boolean inArea(String text, Set<String> areas) {
        if (areas.isEmpty()) {
            return true;
        }
        boolean other = false;
        for (Map.Entry<String, Pattern> area : AREAS.entrySet()) {
            if (area.getValue().matcher(text).find()) {
                if (areas.contains(area.getKey())) {
                    return true;
                }
                other = true;
            }
        }
        return !other;
    }

    private static String absolute(URI base, String href) {
        String raw = href.strip().replace("&amp;", "&").replace(" ", "%20");
        if (raw.startsWith("#")) {
            return null;
        }
        try {
            URI link = base.resolve(raw);
            String scheme = link.getScheme();
            String url = link.toString();
            boolean web = "https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme);
            return web && link.getHost() != null && link.getRawUserInfo() == null && url.length() <= MAX_URL ? url : null;
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }
}
