package dev.jobdragon.contests;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ManualOnlySitesTest {

    @Test
    void matchesTheForbiddenSitesAndTheirSubdomainsOnly() {
        assertThat(ManualOnlySites.matches("https://br.linkedin.com/showcase/avanade-brasil")).isTrue();
        assertThat(ManualOnlySites.matches("https://LinkedIn.com./jobs")).isTrue();
        assertThat(ManualOnlySites.matches("https://conhecimento.fgv.br/concursos")).isTrue();
        assertThat(ManualOnlySites.matches("https://notlinkedin.com/x")).isFalse();
        assertThat(ManualOnlySites.matches("https://linkedin.com.example.org/x")).isFalse();
        assertThat(ManualOnlySites.matches("https://dev.events/hackathons")).isFalse();
    }
}
