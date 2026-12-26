package dev.jobdragon.contests;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import dev.jobdragon.ApiTestSupport;

/** Fontes de concursos e hackathons: a pessoa cadastra, troca a frequência, pausa e exclui; só nas suas. */
class ContestSourceIntegrationTest extends ApiTestSupport {

    private static final String PAGE = "https://93.184.216.34/concursos";

    private String criar(String token, String url, int frequencia) throws Exception {
        return read(postJson(token, "/api/v1/contest-sources", """
                {"name":"Fonte de teste","kind":"HACKATHON","url":"%s","frequencyHours":%d}"""
                .formatted(url, frequencia)).andExpect(status().isCreated()), "$.id");
    }

    private org.springframework.test.web.servlet.ResultActions patchJson(String token, String id, String json) throws Exception {
        return mvc.perform(auth(patch("/api/v1/contest-sources/" + id), token)
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void createsWithDefaultsAndListsOnlyTheOwnSources() throws Exception {
        String dono = newUser();
        postJson(dono, "/api/v1/contest-sources", """
                {"name":"Devpost","url":"%s","frequencyHours":24}""".formatted(PAGE))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.kind").value("CONCURSO"))
                .andExpect(jsonPath("$.enabled").value(true))
                .andExpect(jsonPath("$.frequencyHours").value(24));

        getJson(newUser(), "/api/v1/contest-sources")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void rejectsPrivateAddressesAndNonWebSchemes() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Local","url":"http://127.0.0.1/x","frequencyHours":24}""")
                .andExpect(status().is4xxClientError());
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Arquivo","url":"ftp://93.184.216.34/x","frequencyHours":24}""")
                .andExpect(status().isBadRequest());
    }

    @Test
    void keepsFrequencyWithinSixToOneHundredSixtyEightHours() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Rápida demais","url":"%s","frequencyHours":5}""".formatted(PAGE))
                .andExpect(status().isBadRequest());
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Lenta demais","url":"%s","frequencyHours":169}""".formatted(PAGE))
                .andExpect(status().isBadRequest());
    }

    @Test
    void refusesTheSameUrlTwiceForTheSameUser() throws Exception {
        String token = newUser();
        criar(token, PAGE, 24);
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Repetida","url":"%s","frequencyHours":12}""".formatted(PAGE))
                .andExpect(status().isConflict());
    }

    @Test
    void addingFromTheOtherScreenBringsTheHiddenSourceThere() throws Exception {
        String token = newUser();
        String id = read(postJson(token, "/api/v1/contest-sources", """
                {"name":"Página","kind":"CONCURSO","url":"%s","frequencyHours":24,"enabled":false}""".formatted(PAGE))
                .andExpect(status().isCreated()), "$.id");

        postJson(token, "/api/v1/contest-sources", """
                {"name":"Sem tipo","url":"%s","frequencyHours":24}""".formatted(PAGE))
                .andExpect(status().isConflict());
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Avanade","kind":"HACKATHON","url":"%s","frequencyHours":12}""".formatted(PAGE))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.kind").value("HACKATHON"))
                .andExpect(jsonPath("$.name").value("Avanade"))
                .andExpect(jsonPath("$.enabled").value(true));
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Outra","kind":"TRAINEE","url":"%s","frequencyHours":12}""".formatted(PAGE))
                .andExpect(status().isConflict());
        getJson(token, "/api/v1/contest-sources").andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void marksSitesThatForbidAutomatedReadingAsManual() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Perfil","url":"https://www.linkedin.com/showcase/x","frequencyHours":24}""")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.manualOnly").value(true));
        postJson(token, "/api/v1/contest-sources", """
                {"name":"Livre","url":"%s","frequencyHours":24}""".formatted(PAGE))
                .andExpect(jsonPath("$.manualOnly").value(false));
    }

    @Test
    void patchChangesOnlyTheSentFields() throws Exception {
        String token = newUser();
        String id = criar(token, PAGE, 24);

        patchJson(token, id, """
                {"frequencyHours":48,"enabled":false}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.frequencyHours").value(48))
                .andExpect(jsonPath("$.enabled").value(false))
                .andExpect(jsonPath("$.name").value("Fonte de teste"))
                .andExpect(jsonPath("$.url").value(PAGE));
    }

    @Test
    void patchRejectsBlankNameAndOutOfRangeFrequency() throws Exception {
        String token = newUser();
        String id = criar(token, PAGE, 24);

        patchJson(token, id, """
                {"name":"   "}""").andExpect(status().isBadRequest());
        patchJson(token, id, """
                {"frequencyHours":1}""").andExpect(status().isBadRequest());
    }

    @Test
    void deleteRemovesTheSource() throws Exception {
        String token = newUser();
        String id = criar(token, PAGE, 24);

        deleteJson(token, "/api/v1/contest-sources/" + id).andExpect(status().isNoContent());
        getJson(token, "/api/v1/contest-sources").andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void anotherUserCannotEditOrDeleteTheSource() throws Exception {
        String dono = newUser();
        String id = criar(dono, PAGE, 24);
        String outro = newUser();

        patchJson(outro, id, """
                {"enabled":false}""").andExpect(status().isNotFound());
        deleteJson(outro, "/api/v1/contest-sources/" + id).andExpect(status().isNotFound());
        getJson(dono, "/api/v1/contest-sources").andExpect(jsonPath("$[0].enabled").value(true));
    }
}
