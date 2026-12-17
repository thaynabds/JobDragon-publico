package dev.jobdragon.jobs;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import dev.jobdragon.ApiTestSupport;

/** Sem modalidade informada, a vaga recebe a modalidade do próprio texto (título, localização ou descrição). */
class JobWorkModeFromTextTest extends ApiTestSupport {

    @Test
    void workModeIsReadFromTheDescriptionWhenTheSourceDoesNotGiveOne() throws Exception {
        String token = newUser();
        String id = read(postJson(token, "/api/v1/jobs", """
                {"source":"MANUAL","url":"https://empresa.test/vagas/texto-remoto","company":"Texto SA",
                 "title":"Desenvolvedora Java","description":"Vaga 100% remota para o Brasil.",
                 "requirements":[{"kind":"MANDATORY","text":"Java","skill":"Java"}]}""")
                .andExpect(status().isCreated()), "$.id");
        getJson(token, "/api/v1/jobs/" + id).andExpect(jsonPath("$.workMode").value("REMOTE"));
    }

    @Test
    void ambiguousTextLeavesTheWorkModeEmpty() throws Exception {
        String token = newUser();
        String id = read(postJson(token, "/api/v1/jobs", """
                {"source":"MANUAL","url":"https://empresa.test/vagas/texto-ambiguo","company":"Ambiguo SA",
                 "title":"Desenvolvedora Java","description":"Hybrid and remote options for you.",
                 "requirements":[{"kind":"MANDATORY","text":"Java","skill":"Java"}]}""")
                .andExpect(status().isCreated()), "$.id");
        getJson(token, "/api/v1/jobs/" + id).andExpect(jsonPath("$.workMode").value(nullValue()));
    }
}
