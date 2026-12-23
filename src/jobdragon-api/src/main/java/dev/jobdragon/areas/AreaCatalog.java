package dev.jobdragon.areas;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import dev.jobdragon.common.error.DomainException;

/**
 * Árvore de áreas e profissões usada por concursos, hackathons, programas e perfis. A pessoa pode escolher uma área
 * inteira (ex.: TI) ou profissões específicas (ex.: TI.DEV.BACK), inclusive várias ao mesmo tempo.
 *
 * <p>Os códigos são estáveis e gravados no banco: nunca renomeie um código existente; só acrescente.
 */
public final class AreaCatalog {

    /** Quantidade máxima de áreas ou profissões escolhidas num mesmo registro. */
    public static final int MAX_SELECTED = 30;

    private static final String SEPARATOR = ",";
    private static final char LEVEL = '.';

    /** Nó da árvore: área (com filhos) ou profissão (sem filhos). */
    public record Node(String code, String name, List<Node> children) {

        public Node {
            children = List.copyOf(children);
        }
    }

    private static final List<Node> TREE = List.of(
            area("TI", "Tecnologia da informação",
                    area("TI.DEV", "Desenvolvimento de software",
                            leaf("TI.DEV.BACK", "Desenvolvedor back-end"),
                            leaf("TI.DEV.FRONT", "Desenvolvedor front-end"),
                            leaf("TI.DEV.FULL", "Desenvolvedor full-stack"),
                            leaf("TI.DEV.MOBILE", "Desenvolvedor mobile")),
                    area("TI.DADOS", "Dados e inteligência artificial",
                            leaf("TI.DADOS.ANALISTA", "Analista de dados"),
                            leaf("TI.DADOS.ENG", "Engenheiro de dados"),
                            leaf("TI.DADOS.CIENTISTA", "Cientista de dados"),
                            leaf("TI.DADOS.ML", "Engenheiro de machine learning")),
                    area("TI.INFRA", "Infraestrutura e redes",
                            leaf("TI.INFRA.DEVOPS", "DevOps / SRE"),
                            leaf("TI.INFRA.CLOUD", "Administrador de nuvem"),
                            leaf("TI.INFRA.REDES", "Administrador de redes"),
                            leaf("TI.INFRA.SUPORTE", "Suporte técnico")),
                    area("TI.SEG", "Segurança da informação",
                            leaf("TI.SEG.ANALISTA", "Analista de segurança"),
                            leaf("TI.SEG.PENTEST", "Pentester")),
                    area("TI.QA", "Qualidade de software",
                            leaf("TI.QA.TESTER", "Analista de testes"),
                            leaf("TI.QA.AUTO", "Automação de testes")),
                    area("TI.GESTAO", "Gestão e produto",
                            leaf("TI.GESTAO.PM", "Gerente de projetos de TI"),
                            leaf("TI.GESTAO.PO", "Product owner"),
                            leaf("TI.GESTAO.UX", "Designer de UX/UI"))),
            area("TEL", "Telecomunicações e eletrônica",
                    leaf("TEL.ENG", "Engenheiro de telecomunicações"),
                    leaf("TEL.TEC", "Técnico de redes e telecomunicações")),
            area("ADM", "Administração",
                    leaf("ADM.ASSIST", "Assistente administrativo"),
                    leaf("ADM.RH", "Analista de recursos humanos"),
                    leaf("ADM.FIN", "Analista financeiro"),
                    leaf("ADM.CONTABIL", "Contador"),
                    leaf("ADM.LOG", "Analista de compras e logística")),
            area("EDU", "Educação",
                    leaf("EDU.DOC", "Professor da educação básica"),
                    leaf("EDU.SUP", "Professor do ensino superior"),
                    leaf("EDU.COORD", "Coordenador pedagógico"),
                    leaf("EDU.APOIO", "Apoio escolar")),
            area("SAUDE", "Saúde",
                    leaf("SAUDE.MED", "Médico"),
                    leaf("SAUDE.ENF", "Enfermeiro"),
                    leaf("SAUDE.TEC", "Técnico de enfermagem"),
                    leaf("SAUDE.FARM", "Farmacêutico"),
                    leaf("SAUDE.FISIO", "Fisioterapeuta"),
                    leaf("SAUDE.ADM", "Assistente administrativo em saúde")),
            area("VET", "Veterinária",
                    leaf("VET.CLIN", "Médico veterinário"),
                    leaf("VET.SILVESTRE", "Médico veterinário de animais silvestres"),
                    leaf("VET.TEC", "Técnico veterinário"),
                    leaf("VET.PESQ", "Pesquisador em saúde animal")));

    private static final Map<String, String> NAMES = new LinkedHashMap<>();

    static {
        collect(TREE, NAMES);
    }

    private AreaCatalog() {
    }

    /** Árvore completa para a tela de seleção. */
    public static List<Node> tree() {
        return TREE;
    }

    /** Todos os códigos (áreas e profissões) com o nome de cada um. */
    public static Map<String, String> names() {
        return Collections.unmodifiableMap(NAMES);
    }

    /** Confere os códigos recebidos, remove repetidos e devolve a lista na ordem escolhida. */
    public static List<String> validate(List<String> codes) {
        if (codes == null || codes.isEmpty()) {
            return List.of();
        }
        Set<String> selected = new LinkedHashSet<>();
        for (String raw : codes) {
            String code = raw == null ? "" : raw.strip();
            if (!NAMES.containsKey(code)) {
                throw DomainException.badRequest("area_unknown", "Área ou profissão desconhecida: " + code);
            }
            selected.add(code);
        }
        if (selected.size() > MAX_SELECTED) {
            throw DomainException.badRequest("areas_limit", "Escolha no máximo " + MAX_SELECTED + " áreas ou profissões");
        }
        return List.copyOf(selected);
    }

    /** Grava a lista num campo de texto simples (os códigos não têm vírgula). */
    public static String join(List<String> codes) {
        return codes == null ? "" : String.join(SEPARATOR, codes);
    }

    /** Lê o campo gravado; valores vazios viram lista vazia. */
    public static List<String> split(String stored) {
        if (stored == null || stored.isBlank()) {
            return List.of();
        }
        List<String> values = new ArrayList<>();
        for (String part : stored.split(SEPARATOR)) {
            if (!part.isBlank()) {
                values.add(part.strip());
            }
        }
        return List.copyOf(values);
    }

    /**
     * Confere se alguma das áreas gravadas pertence ao filtro. Filtrar por uma área (TI) inclui as profissões dela
     * (TI.DEV.BACK); filtrar por uma profissão não inclui a área inteira.
     */
    public static boolean matches(List<String> stored, String filter) {
        if (filter == null || filter.isBlank()) {
            return true;
        }
        String wanted = filter.strip();
        return stored.stream().anyMatch(code -> code.equals(wanted) || code.startsWith(wanted + LEVEL));
    }

    private static Node area(String code, String name, Node... children) {
        return new Node(code, name, List.of(children));
    }

    private static Node leaf(String code, String name) {
        return new Node(code, name, List.of());
    }

    private static void collect(List<Node> nodes, Map<String, String> into) {
        for (Node node : nodes) {
            if (into.put(node.code(), node.name()) != null) {
                throw new IllegalStateException("Código de área repetido: " + node.code());
            }
            collect(node.children(), into);
        }
    }
}
