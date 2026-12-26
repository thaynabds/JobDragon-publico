package dev.jobdragon.contests;

import java.net.URI;
import java.util.List;
import java.util.Locale;

/**
 * Sites cujos termos proíbem leitura automática: o Job Dragon não faz nenhuma requisição a eles; a pessoa abre no
 * navegador e olha (issue #480).
 */
final class ManualOnlySites {

    private static final List<String> DOMAINS = List.of("linkedin.com", "indeed.com", "glassdoor.com",
            "glassdoor.com.br", "instagram.com", "facebook.com", "x.com", "twitter.com", "conhecimento.fgv.br");

    private ManualOnlySites() {
    }

    static boolean matches(String url) {
        String host = URI.create(url).getHost();
        if (host == null) {
            return false;
        }
        String clean = host.toLowerCase(Locale.ROOT).replaceAll("\\.+$", "");
        return DOMAINS.stream().anyMatch(domain -> clean.equals(domain) || clean.endsWith("." + domain));
    }
}
