package dev.jobdragon.career;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

import dev.jobdragon.common.domain.LanguageLevel;
import dev.jobdragon.common.text.SkillNormalizer;
import dev.jobdragon.common.text.TextNormalizer;
import dev.jobdragon.profiles.ProfileDtos.EntryDto;
import dev.jobdragon.profiles.ProfileDtos.LanguageView;
import dev.jobdragon.profiles.ProfileDtos.ProfileResponse;
import dev.jobdragon.profiles.ProfileDtos.SkillView;
import dev.jobdragon.profiles.ProfileEntry.Kind;

/**
 * Análise do currículo para quem não sabe a que vagas se candidatar (issue #256): pontos fortes, pontos fracos, áreas
 * onde o perfil rende mais e cargos para procurar. Função pura, sem IA e sem custo: só lê o perfil e as competências
 * pedidas nas vagas que a própria conta coletou. Nunca acrescenta nada ao perfil.
 *
 * <p>Cada ponto sai como código e parâmetros, e o painel monta a frase no idioma da pessoa. Os parâmetros são valores
 * do próprio perfil (nomes de competências, contagens), nunca texto montado aqui.
 */
public final class ResumeAnalyzer {

    /** Competência pedida em pelo menos esta fração das vagas conta como "muito pedida". */
    static final int DEMAND_PERCENT = 20;
    static final int MIN_JOBS_FOR_DEMAND = 5;
    static final int FEW_SKILLS = 5;
    static final int SHORT_SUMMARY = 120;
    static final int SHORT_DESCRIPTION = 40;
    static final int MAX_AREAS = 4;
    /** Quantas competências de uma área bastam para 100%: ninguém precisa dominar a lista inteira. */
    static final int AREA_TARGET = 5;
    /** Nível que uma competência citada só num item do histórico (sem nível no perfil) recebe. */
    static final int ENTRY_ONLY_LEVEL = 2;
    private static final int STRONG_LEVEL = 4;
    private static final int LIST_LIMIT = 5;
    private static final Pattern NUMBER = Pattern.compile("\\d");

    public record Point(String code, Map<String, String> params) {
        public Point {
            params = Map.copyOf(params);
        }
    }

    public record AreaFit(String area, int percent, List<String> matched, List<String> missing, boolean experience) {
    }

    public record JobFit(UUID jobId, String title, String company, Integer score, String recommendation) {
    }

    public record Analysis(int score, List<Point> strengths, List<Point> weaknesses, List<AreaFit> areas, List<JobFit> jobs,
            int jobsSeen) {
    }

    /** Uma área profissional: competências típicas (já na forma canônica) e palavras de cargo. */
    record Area(String code, List<String> skills, List<String> titleWords) {
    }

    /**
     * Catálogo fixo e conservador de áreas. As competências passam por {@link SkillNormalizer}, então "JS" e
     * "JavaScript" contam igual. A lista vale para qualquer área de atuação, não só tecnologia.
     */
    static final List<Area> AREAS = List.of(
            area("BACKEND", "java, spring boot, sql, rest, docker, postgresql, mysql, microsservicos, junit, hibernate, redis, python, node.js, csharp, dotnet, go, php, kotlin, django, fastapi, flask, laravel, ruby, spring",
                    "back-end, backend, back end, java, api, servidor"),
            area("FRONTEND", "javascript, typescript, react, vue, angular, html, css, sass, tailwind, next.js, redux, jest",
                    "front-end, frontend, front end, web, interface"),
            area("FULLSTACK", "javascript, typescript, react, node.js, java, python, sql, html, css, rest, docker, git",
                    "full stack, fullstack, full-stack"),
            area("MOBILE", "kotlin, swift, flutter, dart, react native, android, ios, java",
                    "mobile, android, ios, aplicativo"),
            area("DATA", "python, sql, pandas, power bi, excel, estatistica, machine learning, spark, tableau, r, etl, numpy",
                    "dados, data, analista de dados, cientista, bi"),
            area("DEVOPS", "docker, kubernetes, aws, azure, gcp, terraform, linux, ci/cd, jenkins, github actions, ansible, git",
                    "devops, sre, cloud, nuvem, infraestrutura, plataforma"),
            area("QA", "testes, selenium, cypress, playwright, junit, jest, automacao de testes, qa, postman, bdd",
                    "qa, teste, testes, qualidade, tester"),
            area("SECURITY", "seguranca da informacao, owasp, pentest, siem, iso 27001, firewall, linux, redes, criptografia",
                    "seguranca, security, ciberseguranca, soc"),
            area("SUPPORT", "linux, windows, redes, help desk, suporte tecnico, active directory, itil, hardware, office",
                    "suporte, help desk, service desk, infraestrutura, tecnico"),
            area("UX", "figma, ux, ui, prototipacao, pesquisa com usuarios, design thinking, adobe xd, acessibilidade",
                    "ux, ui, designer, design de produto"),
            area("PRODUCT", "scrum, kanban, agil, jira, gestao de projetos, product owner, okr, pmbok, roadmap",
                    "produto, product, projetos, project, scrum master, po"),
            area("ADMIN", "excel, contabilidade, financeiro, sap, faturamento, contas a pagar, contas a receber, office, planilhas",
                    "administrativo, financeiro, contabil, assistente, auxiliar"),
            area("SALES", "atendimento ao cliente, vendas, crm, negociacao, salesforce, comunicacao, telemarketing, pos-venda",
                    "vendas, vendedor, vendedora, comercial, atendimento, atendente, sdr, customer success"),
            area("MARKETING", "marketing digital, seo, redes sociais, google ads, copywriting, google analytics, canva, social media",
                    "marketing, social media, conteudo, growth"),
            area("HR", "recrutamento, selecao, departamento pessoal, folha de pagamento, treinamento, gestao de pessoas",
                    "rh, recursos humanos, recrutador, people, talent"));

    private ResumeAnalyzer() {
    }

    private static Area area(String code, String skills, String titleWords) {
        return new Area(code, split(skills).stream().map(SkillNormalizer::normalize).distinct().toList(),
                split(titleWords).stream().map(TextNormalizer::normalize).toList());
    }

    private static List<String> split(String csv) {
        return java.util.Arrays.stream(csv.split(",")).map(String::strip).filter(s -> !s.isEmpty()).toList();
    }

    /**
     * Analisa o perfil.
     *
     * @param demand quantas vagas coletadas pedem cada competência (forma canônica)
     * @param jobsSeen total de vagas olhadas para contar a demanda
     * @param jobs vagas coletadas que mais combinam, já avaliadas
     */
    public static Analysis analyze(ProfileResponse p, Map<String, Integer> demand, int jobsSeen, List<JobFit> jobs, LocalDate today) {
        Map<String, Integer> owned = ownedSkills(p);
        Map<String, String> display = displayNames(p);
        List<EntryDto> entries = p.entries() == null ? List.of() : p.entries();
        List<EntryDto> experiences = entries.stream().filter(e -> e.kind() == Kind.EXPERIENCE).toList();
        List<Point> strengths = new ArrayList<>();
        List<Point> weaknesses = new ArrayList<>();

        List<String> top = (p.skills() == null ? List.<SkillView>of() : p.skills()).stream()
                .filter(s -> s.level() >= STRONG_LEVEL || (s.totalYears() != null && s.totalYears().doubleValue() >= 2))
                .sorted(Comparator.comparingInt(SkillView::level).reversed()).map(SkillView::name).limit(LIST_LIMIT).toList();
        if (!top.isEmpty()) {
            strengths.add(point("TOP_SKILLS", "skills", String.join(", ", top)));
        }
        if (owned.size() < FEW_SKILLS) {
            weaknesses.add(point("FEW_SKILLS", "count", String.valueOf(owned.size())));
        }

        boolean demandKnown = jobsSeen >= MIN_JOBS_FOR_DEMAND;
        if (demandKnown) {
            List<Map.Entry<String, Integer>> wanted = demand.entrySet().stream()
                    .filter(e -> 100 * e.getValue() >= DEMAND_PERCENT * jobsSeen)
                    .sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey())).toList();
            List<String> have = wanted.stream().map(Map.Entry::getKey).filter(owned::containsKey).map(k -> display.getOrDefault(k, k))
                    .limit(LIST_LIMIT).toList();
            List<String> lack = wanted.stream().map(Map.Entry::getKey).filter(k -> !owned.containsKey(k)).limit(LIST_LIMIT).toList();
            if (!have.isEmpty()) {
                strengths.add(point("IN_DEMAND", "skills", String.join(", ", have)));
            }
            if (!lack.isEmpty()) {
                weaknesses.add(point("MISSING_DEMAND", "skills", String.join(", ", lack)));
            }
        }

        if (experiences.isEmpty()) {
            weaknesses.add(new Point("NO_EXPERIENCE", Map.of()));
        } else {
            long months = experiences.stream().mapToLong(e -> months(e, today)).sum();
            strengths.add(new Point("EXPERIENCE", Map.of("count", String.valueOf(experiences.size()), "years", String.valueOf(months / 12))));
            long empty = experiences.stream().filter(e -> e.description() == null || e.description().strip().length() < SHORT_DESCRIPTION).count();
            if (empty > 0) {
                weaknesses.add(point("EMPTY_DESCRIPTIONS", "count", String.valueOf(empty)));
            }
        }
        boolean results = entries.stream().anyMatch(e -> e.description() != null && NUMBER.matcher(e.description()).find());
        if (results) {
            strengths.add(new Point("RESULTS", Map.of()));
        } else if (!experiences.isEmpty() || entries.stream().anyMatch(e -> e.kind() == Kind.PROJECT)) {
            weaknesses.add(new Point("NO_RESULTS", Map.of()));
        }

        long projects = entries.stream().filter(e -> e.kind() == Kind.PROJECT).count();
        if (projects > 0) {
            strengths.add(point("PROJECTS", "count", String.valueOf(projects)));
        } else if (experiences.isEmpty()) {
            weaknesses.add(new Point("NO_PROJECTS", Map.of()));
        }
        long certificates = entries.stream().filter(e -> e.kind() == Kind.CERTIFICATION || e.kind() == Kind.COURSE).count();
        if (certificates > 0) {
            strengths.add(point("CERTIFICATIONS", "count", String.valueOf(certificates)));
        }
        if (entries.stream().anyMatch(e -> e.kind() == Kind.EDUCATION)) {
            strengths.add(new Point("EDUCATION", Map.of()));
        } else {
            weaknesses.add(new Point("NO_EDUCATION", Map.of()));
        }

        List<String> foreign = (p.languages() == null ? List.<LanguageView>of() : p.languages()).stream()
                .filter(l -> l.code() != null && !l.code().toLowerCase(java.util.Locale.ROOT).startsWith("pt"))
                .filter(l -> l.level() != null && l.level().compareTo(LanguageLevel.B1) >= 0)
                .map(l -> l.code() + " " + l.level()).toList();
        if (!foreign.isEmpty()) {
            strengths.add(point("LANGUAGES", "languages", String.join(", ", foreign)));
        } else {
            weaknesses.add(new Point("NO_LANGUAGES", Map.of()));
        }

        String summary = p.summary() == null ? "" : p.summary().strip();
        if (summary.isEmpty()) {
            weaknesses.add(new Point("NO_SUMMARY", Map.of()));
        } else if (summary.length() < SHORT_SUMMARY) {
            weaknesses.add(new Point("SHORT_SUMMARY", Map.of()));
        } else {
            strengths.add(new Point("SUMMARY", Map.of()));
        }
        if (blank(p.headline()) && blank(p.currentTitle())) {
            weaknesses.add(new Point("NO_HEADLINE", Map.of()));
        }
        if (blank(p.linkedinUrl()) && blank(p.githubUrl()) && blank(p.portfolioUrl()) && blank(p.websiteUrl())) {
            weaknesses.add(new Point("NO_LINKS", Map.of()));
        } else {
            strengths.add(new Point("LINKS", Map.of()));
        }
        if (p.desiredTitles() == null || p.desiredTitles().isEmpty()) {
            weaknesses.add(new Point("NO_DESIRED_TITLES", Map.of()));
        }

        int score = Math.round(100f * strengths.size() / Math.max(1, strengths.size() + weaknesses.size()));
        return new Analysis(score, List.copyOf(strengths), List.copyOf(weaknesses), areas(p, owned, display, demand), List.copyOf(jobs), jobsSeen);
    }

    /**
     * Áreas onde o perfil rende mais, da maior para a menor afinidade. Área sem nenhuma competência fica de fora. O que
     * falta vem primeiro pelo que as vagas coletadas mais pedem, depois pela ordem do catálogo, sem variantes do que a
     * pessoa já tem ("spring" para quem tem "spring boot").
     */
    static List<AreaFit> areas(ProfileResponse p, Map<String, Integer> owned, Map<String, String> display, Map<String, Integer> demand) {
        String history = TextNormalizer.normalize(String.join(" ", titles(p)));
        List<AreaFit> fits = new ArrayList<>();
        for (Area area : AREAS) {
            List<String> matched = area.skills().stream().filter(owned::containsKey).toList();
            if (matched.isEmpty()) {
                continue;
            }
            double points = matched.stream().map(s -> Math.min(5, owned.get(s)) / 5.0)
                    .sorted(Comparator.reverseOrder()).limit(AREA_TARGET).mapToDouble(Double::doubleValue).sum();
            boolean experience = area.titleWords().stream().anyMatch(w -> containsWord(history, w));
            int percent = (int) Math.min(100, Math.round(100 * points / AREA_TARGET) + (experience ? 15 : 0));
            List<String> missing = area.skills().stream().filter(s -> !owned.containsKey(s) && !variantOfOwned(s, owned.keySet()))
                    .sorted(Comparator.comparingInt((String s) -> demand.getOrDefault(s, 0)).reversed()).limit(LIST_LIMIT).toList();
            fits.add(new AreaFit(area.code(), percent, matched.stream().map(s -> display.getOrDefault(s, s)).toList(), missing, experience));
        }
        fits.sort(Comparator.comparingInt(AreaFit::percent).reversed().thenComparing(AreaFit::area));
        return List.copyOf(fits.subList(0, Math.min(MAX_AREAS, fits.size())));
    }

    /** Competências do perfil e as citadas nos itens do histórico, na forma canônica, com o maior nível encontrado. */
    static Map<String, Integer> ownedSkills(ProfileResponse p) {
        Map<String, Integer> owned = new LinkedHashMap<>();
        if (p.skills() != null) {
            p.skills().forEach(s -> owned.merge(SkillNormalizer.normalize(s.name()), Math.max(1, s.level()), Math::max));
        }
        if (p.entries() != null) {
            p.entries().stream().flatMap(e -> CareerService.entrySkills(e).stream())
                    .forEach(s -> owned.merge(SkillNormalizer.normalize(s), ENTRY_ONLY_LEVEL, Math::max));
        }
        owned.remove("");
        return owned;
    }

    /** Como a pessoa escreveu cada competência, para mostrar "Spring Boot" em vez da forma canônica "spring boot". */
    private static Map<String, String> displayNames(ProfileResponse p) {
        Map<String, String> names = new LinkedHashMap<>();
        if (p.entries() != null) {
            p.entries().stream().flatMap(e -> CareerService.entrySkills(e).stream()).forEach(s -> names.put(SkillNormalizer.normalize(s), s));
        }
        if (p.skills() != null) {
            p.skills().forEach(s -> names.put(SkillNormalizer.normalize(s.name()), s.name()));
        }
        return names;
    }

    private static Set<String> titles(ProfileResponse p) {
        Set<String> titles = new LinkedHashSet<>();
        add(titles, p.headline());
        add(titles, p.currentTitle());
        if (p.desiredTitles() != null) {
            p.desiredTitles().forEach(t -> add(titles, t));
        }
        if (p.entries() != null) {
            p.entries().stream().filter(e -> e.kind() == Kind.EXPERIENCE || e.kind() == Kind.PROJECT).forEach(e -> add(titles, e.title()));
        }
        return titles;
    }

    private static void add(Set<String> set, String value) {
        if (!blank(value)) {
            set.add(value);
        }
    }

    /** "spring" e "spring boot" são da mesma família: quem tem uma não precisa ver a outra como lacuna. */
    static boolean variantOfOwned(String skill, Set<String> owned) {
        return owned.stream().anyMatch(o -> o.startsWith(skill + " ") || skill.startsWith(o + " "));
    }

    /** Palavra ou expressão inteira, para "ui" não casar dentro de "construir". */
    static boolean containsWord(String normalizedText, String normalizedWord) {
        return (" " + normalizedText.replaceAll("[^a-z0-9+#.]+", " ") + " ").contains(" " + normalizedWord.replaceAll("[^a-z0-9+#.]+", " ").strip() + " ");
    }

    private static long months(EntryDto e, LocalDate today) {
        if (e.startDate() == null) {
            return 0;
        }
        LocalDate end = e.endDate() != null ? e.endDate() : today;
        return Math.max(0, ChronoUnit.MONTHS.between(e.startDate(), end));
    }

    private static Point point(String code, String key, String value) {
        return new Point(code, Map.of(key, value));
    }

    private static boolean blank(String value) {
        return value == null || value.isBlank();
    }
}
