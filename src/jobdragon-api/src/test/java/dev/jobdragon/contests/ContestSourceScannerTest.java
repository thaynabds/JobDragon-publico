package dev.jobdragon.contests;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import dev.jobdragon.ApiTestSupport;
import dev.jobdragon.contests.ContestDtos.ContestKind;
import dev.jobdragon.jobs.link.SafeWebFetcher;

/** Busca nas fontes cadastradas: filtra por tipo e área, respeita robots.txt e não repete aviso. */
class ContestSourceScannerTest extends ApiTestSupport {

    private static final String PAGE = "https://93.184.216.34/eventos";
    private static final String HTML = """
            <a href="/h1">Hackathon de software 2027: <b>inscrições</b></a>
            <a href="/h2">Hackathon hospitalar de enfermagem</a>
            <a href="/h3">Hackathon 2025 encerrado</a>
            <a href="javascript:alert(1)">Hackathon de dados com script</a>
            <a href="/sobre">Sobre a nossa instituição</a>""";

    @MockitoBean
    SafeWebFetcher fetcher;

    @Autowired
    ContestSourceScanner scanner;

    private void serves(String robots, String html) {
        when(fetcher.fetchBytes(any(), anyInt())).thenAnswer(call -> (call.<URI>getArgument(0).getPath().equals("/robots.txt")
                ? robots : html).getBytes(StandardCharsets.UTF_8));
    }

    private String source(String token) throws Exception {
        return read(postJson(token, "/api/v1/contest-sources", """
                {"name":"Eventos","kind":"HACKATHON","url":"%s","frequencyHours":24}""".formatted(PAGE))
                .andExpect(status().isCreated()), "$.id");
    }

    @Test
    void filtersByKindAreaClosedAndScheme() {
        var links = OpportunityLinks.find(URI.create(PAGE), HTML, ContestKind.HACKATHON, Set.of("TI"), 2026);

        assertThat(links).extracting(OpportunityLinks.Link::url).containsExactly("https://93.184.216.34/h1");
        assertThat(links.get(0).title()).isEqualTo("Hackathon de software 2027: inscrições");
    }

    @Test
    void notifiesOnlyOnceAndRecordsTheCheck() throws Exception {
        serves("User-agent: *\n", HTML);
        String token = newUser();
        source(token);

        scanner.scanDue();
        scanner.scanDue();

        getJson(token, "/api/v1/contest-sources").andExpect(jsonPath("$[0].lastStatus").value("OK"));
        getJson(token, "/api/v1/notifications")
                .andExpect(jsonPath("$.items[?(@.actionUrl == 'https://93.184.216.34/h1')]").value(org.hamcrest.Matchers.hasSize(1)));
    }

    @Test
    void skipsEditionsFromPastYears() {
        String html = """
                <a href="/velho">Hackathon de dados 2025</a>
                <a href="/novo">Hackathon de dados 2027</a>
                <a href="/virada">Hackathon de dados 2025/2026</a>""";

        assertThat(OpportunityLinks.find(URI.create(PAGE), html, ContestKind.HACKATHON, Set.of(), 2026))
                .extracting(OpportunityLinks.Link::url)
                .containsExactly("https://93.184.216.34/novo", "https://93.184.216.34/virada");
    }

    @Test
    void sameAddressFromTwoSourcesNotifiesOnce() throws Exception {
        serves("User-agent: *\n", HTML);
        String token = newUser();
        source(token);
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Outra","kind":"HACKATHON","url":"%s-2","frequencyHours":24}""".formatted(PAGE))
                .andExpect(status().isCreated());

        scanner.scanDue();

        getJson(token, "/api/v1/notifications")
                .andExpect(jsonPath("$.items[?(@.actionUrl == 'https://93.184.216.34/h1')]").value(org.hamcrest.Matchers.hasSize(1)));
    }

    @Test
    void hostilePageDoesNotHangTheScanner() {
        String html = "<a href='x' ".repeat(20_000) + "<a href='/y'>".repeat(20_000);

        assertTimeoutPreemptively(Duration.ofSeconds(20),
                () -> OpportunityLinks.find(URI.create(PAGE), html, ContestKind.HACKATHON, Set.of(), 2026));
    }

    @Test
    void respectsRobots() throws Exception {
        serves("User-agent: *\nDisallow: /eventos\n", HTML);
        String token = newUser();
        source(token);

        scanner.scanDue();

        getJson(token, "/api/v1/contest-sources").andExpect(jsonPath("$[0].lastStatus").value("BLOCKED"));
    }
}
