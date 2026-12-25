package dev.jobdragon.career;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

import dev.jobdragon.career.ResumeAnalyzer.Analysis;
import dev.jobdragon.career.ResumeAnalyzer.Point;
import dev.jobdragon.common.domain.LanguageLevel;
import dev.jobdragon.profiles.ProfileDtos.EntryDto;
import dev.jobdragon.profiles.ProfileDtos.LanguageView;
import dev.jobdragon.profiles.ProfileDtos.ProfileResponse;
import dev.jobdragon.profiles.ProfileDtos.SkillView;
import dev.jobdragon.profiles.ProfileEntry.Kind;

/** Análise do currículo (issue #256): só lê o perfil, aponta fortes e fracos e sugere áreas sem inventar nada. */
class ResumeAnalyzerTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 11, 16);

    private static SkillView skill(String name, int level, Integer years) {
        return new SkillView(name, level, years, null, null, years == null ? null : BigDecimal.valueOf(years), true);
    }

    private static EntryDto entry(Kind kind, String title, LocalDate start, String description, String skills) {
        return new EntryDto(kind, title, "Empresa", start, null, description, null, null, null, start != null, null, null, null, null, null,
                null, skills, true, List.of());
    }

    private static ProfileResponse profile(String headline, String summary, String linkedin, List<String> desired, List<SkillView> skills,
            List<LanguageView> languages, List<EntryDto> entries) {
        return new ProfileResponse(null, "Perfil", null, null, 60, null, null, null, null, null, desired, List.of(), List.of(), null, skills, languages,
                entries, headline, summary, null, null, null, null, null, null, null, null, null, null, null, linkedin, null, null, null,
                null, null, null, null, null, null, null, null, null, List.of(), null, null, 0, null, null);
    }

    private static List<String> codes(List<Point> points) {
        return points.stream().map(Point::code).toList();
    }

    @Test
    void perfilCompletoDeBackEndTemPontosFortesEAreaBackEndNoTopo() {
        ProfileResponse p = profile("Desenvolvedora back-end Java", "Desenvolvo APIs REST em Java e Spring Boot, com testes automatizados, "
                + "PostgreSQL e Docker. Gosto de código limpo e de entregar com qualidade.", "https://linkedin.com/in/teste",
                List.of("Desenvolvedora Java"),
                List.of(skill("Java", 5, 3), skill("Spring Boot", 4, 2), skill("PostgreSQL", 3, null), skill("Docker", 3, null), skill("Git", 4, null)),
                List.of(new LanguageView("en", LanguageLevel.B2, true)),
                List.of(entry(Kind.EXPERIENCE, "Desenvolvedora back-end", LocalDate.of(2023, 11, 1),
                                "Criei 12 APIs em Spring Boot e reduzi o tempo de resposta em 40% com cache.", "Spring Boot, Redis"),
                        entry(Kind.EDUCATION, "Análise e Desenvolvimento de Sistemas", null, null, null),
                        entry(Kind.CERTIFICATION, "Oracle Java", null, null, null)));

        Analysis a = ResumeAnalyzer.analyze(p, Map.of("java", 8, "spring boot", 6, "kubernetes", 5), 10, List.of(), TODAY);

        assertThat(codes(a.strengths())).contains("TOP_SKILLS", "IN_DEMAND", "EXPERIENCE", "RESULTS", "EDUCATION", "CERTIFICATIONS",
                "LANGUAGES", "SUMMARY", "LINKS");
        assertThat(a.strengths()).filteredOn(s -> s.code().equals("EXPERIENCE")).first()
                .satisfies(s -> assertThat(s.params()).containsEntry("count", "1").containsEntry("years", "3"));
        assertThat(a.strengths()).filteredOn(s -> s.code().equals("IN_DEMAND")).first()
                .satisfies(s -> assertThat(s.params().get("skills")).isEqualTo("Java, Spring Boot"));
        assertThat(a.weaknesses()).filteredOn(w -> w.code().equals("MISSING_DEMAND")).first()
                .satisfies(w -> assertThat(w.params().get("skills")).isEqualTo("kubernetes"));
        assertThat(codes(a.weaknesses())).doesNotContain("NO_SUMMARY", "NO_LINKS", "NO_EXPERIENCE", "FEW_SKILLS");
        assertThat(a.areas().getFirst().area()).isEqualTo("BACKEND");
        assertThat(a.areas().getFirst().experience()).isTrue();
        assertThat(a.areas().getFirst().matched()).contains("Java", "Spring Boot", "Redis");
        assertThat(a.score()).isGreaterThan(70);
        assertThat(a.areas().getFirst().missing()).doesNotContain("spring").first().isEqualTo("sql");
    }

    @Test
    void lacunaDaAreaVemPeloQueAsVagasMaisPedem() {
        ProfileResponse p = profile(null, null, null, List.of(), List.of(skill("Java", 4, null), skill("Spring Boot", 3, null)), List.of(), List.of());

        Analysis a = ResumeAnalyzer.analyze(p, Map.of("docker", 9, "redis", 4), 10, List.of(), TODAY);

        assertThat(a.areas().getFirst().missing()).startsWith("docker", "redis").doesNotContain("spring");
    }

    @Test
    void perfilVazioSoTemPontosFracosESemAreaInventada() {
        Analysis a = ResumeAnalyzer.analyze(profile(null, null, null, List.of(), List.of(), List.of(), List.of()), Map.of(), 0, List.of(), TODAY);

        assertThat(a.strengths()).isEmpty();
        assertThat(codes(a.weaknesses())).contains("FEW_SKILLS", "NO_EXPERIENCE", "NO_PROJECTS", "NO_EDUCATION", "NO_LANGUAGES", "NO_SUMMARY",
                "NO_HEADLINE", "NO_LINKS", "NO_DESIRED_TITLES");
        assertThat(a.areas()).isEmpty();
        assertThat(a.score()).isZero();
    }

    @Test
    void demandaSoEntraComVagasSuficientes() {
        ProfileResponse p = profile(null, null, null, List.of(), List.of(skill("Java", 3, null)), List.of(), List.of());

        Analysis poucas = ResumeAnalyzer.analyze(p, Map.of("java", 2, "go", 2), 2, List.of(), TODAY);

        assertThat(codes(poucas.strengths())).doesNotContain("IN_DEMAND");
        assertThat(codes(poucas.weaknesses())).doesNotContain("MISSING_DEMAND");
    }

    @Test
    void quemTrabalhouForaDeTiRecebeAreaCompativelPelasCompetencias() {
        ProfileResponse p = profile("Atendente", "Atendimento", null, List.of(),
                List.of(skill("Atendimento ao cliente", 4, 3), skill("Vendas", 3, null), skill("Negociação", 3, null), skill("Excel", 2, null)),
                List.of(new LanguageView("pt", LanguageLevel.C2, true)),
                List.of(entry(Kind.EXPERIENCE, "Vendedora", LocalDate.of(2022, 1, 1), "", null)));

        Analysis a = ResumeAnalyzer.analyze(p, Map.of(), 0, List.of(), TODAY);

        assertThat(a.areas().getFirst().area()).isEqualTo("SALES");
        assertThat(a.areas().getFirst().matched()).contains("Atendimento ao cliente", "Vendas", "Negociação");
        assertThat(codes(a.weaknesses())).contains("EMPTY_DESCRIPTIONS", "NO_RESULTS", "NO_LANGUAGES", "SHORT_SUMMARY");
        assertThat(codes(a.weaknesses())).doesNotContain("NO_HEADLINE");
    }

    @Test
    void palavraDeCargoSoCasaInteira() {
        assertThat(ResumeAnalyzer.containsWord("construir sistemas", "ui")).isFalse();
        assertThat(ResumeAnalyzer.containsWord("designer ui ux", "ui")).isTrue();
        assertThat(ResumeAnalyzer.containsWord("desenvolvedora back end", "back end")).isTrue();
    }

    @Test
    void competenciaCitadaSoNoHistoricoContaComNivelBasico() {
        ProfileResponse p = profile(null, null, null, List.of(), List.of(skill("Java", 5, null)), List.of(),
                List.of(entry(Kind.PROJECT, "Portal", null, "Site", "React; TypeScript")));

        assertThat(ResumeAnalyzer.ownedSkills(p)).containsEntry("java", 5).containsEntry("react", ResumeAnalyzer.ENTRY_ONLY_LEVEL)
                .containsEntry("typescript", ResumeAnalyzer.ENTRY_ONLY_LEVEL);
    }
}
