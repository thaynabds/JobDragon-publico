package dev.jobdragon.jobs;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import dev.jobdragon.ApiTestSupport;

/** Tirar vagas da lista (X e seleção em lote): oculta, não apaga, e só mexe nas vagas da própria conta. */
class JobHideTest extends ApiTestSupport {

    private String job(String token, String n) throws Exception {
        return read(postJson(token, "/api/v1/jobs", """
                {"source":"MANUAL","url":"https://empresa.test/vagas/%s","company":"Empresa %s","title":"Desenvolvedor Java %s",
                 "requirements":[{"kind":"MANDATORY","text":"Java","skill":"Java"}]}""".formatted(n, n, n))
                .andExpect(status().isCreated()), "$.id");
    }

    private void hide(String token, String... ids) throws Exception {
        StringBuilder list = new StringBuilder();
        for (String id : ids) {
            list.append(list.length() == 0 ? "" : ",").append('"').append(id).append('"');
        }
        postJson(token, "/api/v1/jobs/ocultar", "{\"ids\":[" + list + "]}").andExpect(status().isOk());
    }

    @Test
    void hiddenJobsLeaveTheListAndTheSimilarSearchButAreNotDeleted() throws Exception {
        String token = newUser();
        String keep = job(token, "1");
        String gone = job(token, "2");
        String other = job(token, "3");

        postJson(token, "/api/v1/jobs/ocultar", "{\"ids\":[\"" + gone + "\",\"" + other + "\"]}")
                .andExpect(status().isOk()).andExpect(jsonPath("$.count").value(2));
        getJson(token, "/api/v1/jobs").andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(keep));
        // A vaga continua existindo (o detalhe abre), só saiu da lista.
        getJson(token, "/api/v1/jobs/" + gone).andExpect(status().isOk());
        // Ocultar de novo não conta de novo.
        postJson(token, "/api/v1/jobs/ocultar", "{\"ids\":[\"" + gone + "\"]}")
                .andExpect(jsonPath("$.count").value(0));
    }

    @Test
    void hidingIsLimitedToTheOwnAccountAndValidatesTheList() throws Exception {
        String owner = newUser();
        String id = job(owner, "1");
        String intruder = newUser();

        hide(intruder, id);
        getJson(owner, "/api/v1/jobs").andExpect(jsonPath("$.totalElements").value(1));

        postJson(owner, "/api/v1/jobs/ocultar", "{\"ids\":[]}").andExpect(status().isBadRequest());
        postJson(owner, "/api/v1/jobs/ocultar", "{}").andExpect(status().isBadRequest());
        StringBuilder many = new StringBuilder();
        for (int i = 0; i < 101; i++) {
            many.append(i == 0 ? "" : ",").append("\"00000000-0000-0000-0000-").append(String.format("%012d", i)).append('"');
        }
        postJson(owner, "/api/v1/jobs/ocultar", "{\"ids\":[" + many + "]}").andExpect(status().isBadRequest());
    }
}
