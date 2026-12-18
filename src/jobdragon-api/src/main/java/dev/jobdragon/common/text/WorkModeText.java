package dev.jobdragon.common.text;

import java.util.Set;
import java.util.regex.Pattern;

import dev.jobdragon.common.domain.WorkMode;

/**
 * Modalidade (remota, híbrida ou presencial) lida do texto da vaga, quando a fonte não informa um campo próprio.
 * Só decide quando uma única modalidade aparece no texto; se aparecerem duas (ex.: "remote" e "hybrid" num texto que
 * fala de benefícios), fica null, porque o texto não diz qual vale para a vaga. Nunca chuta.
 */
public final class WorkModeText {

    private static final Pattern REMOTE = Pattern.compile(
            "\\b(remote|remoto|remota|remotamente|home office|work from home|from anywhere|anywhere within)\\b");
    private static final Pattern HYBRID = Pattern.compile("\\b(hybrid|hibrido|hibrida)\\b");
    private static final Pattern ONSITE = Pattern.compile(
            "\\b(on site|onsite|presencial|presencialmente|in office|in person)\\b");

    private WorkModeText() {
    }

    /** Modalidade inferida do título, da localização e da descrição; null se não há sinal ou se o sinal é ambíguo. */
    public static WorkMode infer(String... texts) {
        StringBuilder joined = new StringBuilder();
        for (String text : texts) {
            if (text != null && !text.isBlank()) {
                joined.append(' ').append(TextNormalizer.normalize(text));
            }
        }
        String plain = joined.toString();
        if (plain.isBlank()) {
            return null;
        }
        Set<WorkMode> found = new java.util.HashSet<>();
        if (REMOTE.matcher(plain).find()) {
            found.add(WorkMode.REMOTE);
        }
        if (HYBRID.matcher(plain).find()) {
            found.add(WorkMode.HYBRID);
        }
        if (ONSITE.matcher(plain).find()) {
            found.add(WorkMode.ONSITE);
        }
        return found.size() == 1 ? found.iterator().next() : null;
    }
}
