package dev.jobdragon.contests;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import dev.jobdragon.ApiTestSupport;

/** Hackathons e programas usam o mesmo acompanhamento; áreas filtram a lista; o perfil pré-indica campos de inscrição. */
class ContestKindAndAreasTest extends ApiTestSupport {

    @Test
    void arvoreDeAreasEhPublica() throws Exception {
        getJson(newUser(), "/api/v1/contests/areas")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].code").value("TI"))
                .andExpect(jsonPath("$[0].children[0].children[0].code").value("TI.DEV.BACK"));
    }

    @Test
    void tipoEAreasSaoGravadosEOsFiltrosFuncionam() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/contests", "{\"name\":\"Hackathon Teste\",\"kind\":\"HACKATHON\",\"areas\":[\"TI.DEV.BACK\"]}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.kind").value("HACKATHON"))
                .andExpect(jsonPath("$.areas[0]").value("TI.DEV.BACK"));
        postJson(token, "/api/v1/contests", "{\"name\":\"Concurso Saúde\",\"areas\":[\"SAUDE\"]}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.kind").value("CONCURSO"));
        postJson(token, "/api/v1/contests", "{\"name\":\"Bootcamp\",\"kind\":\"BOOTCAMP\"}").andExpect(status().isCreated());

        getJson(token, "/api/v1/contests?kind=HACKATHON")
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Hackathon Teste"));
        getJson(token, "/api/v1/contests?area=TI")
                .andExpect(jsonPath("$.length()").value(1));
        getJson(token, "/api/v1/contests?area=TI.DEV.FRONT").andExpect(jsonPath("$.length()").value(0));
        getJson(token, "/api/v1/contests").andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    void areaOuTipoDesconhecidoEhRecusado() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/contests", "{\"name\":\"X\",\"areas\":[\"XPTO\"]}").andExpect(status().isBadRequest());
        postJson(token, "/api/v1/contests", "{\"name\":\"X\",\"kind\":\"LOTERIA\"}").andExpect(status().isBadRequest());
    }

    @Test
    void perfilPreIndicaCamposESensiveisFicamComAPessoa() throws Exception {
        String token = newUser();
        String profile = read(postJson(token, "/api/v1/profiles", """
                {"name":"Dados","seniority":"JUNIOR","desiredTitles":["Analista de dados"],
                 "areas":["TI.DADOS.ANALISTA"],"objective":"Atuar com dados"}""")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.areas[0]").value("TI.DADOS.ANALISTA")), "$.id");
        String contest = read(postJson(token, "/api/v1/contests", "{\"name\":\"Concurso Dados\"}")
                .andExpect(status().isCreated()), "$.id");

        getJson(token, "/api/v1/contests/" + contest + "/prefill?profileId=" + profile)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.field=='cargo')].value").value(hasItem("Analista de dados")))
                .andExpect(jsonPath("$[?(@.field=='areas')].value").value(hasItem("Analista de dados")))
                .andExpect(jsonPath("$[?(@.field=='cpf' && @.source=='PERFIL')]").isEmpty())
                .andExpect(jsonPath("$[?(@.field=='cpf' && @.source=='PESSOA')]").isNotEmpty())
                .andExpect(jsonPath("$[?(@.field=='senha' && @.source=='PESSOA')]").isNotEmpty());
    }

    @Test
    void prefillDeOutraContaRecebe404() throws Exception {
        String owner = newUser();
        String profile = read(postJson(owner, "/api/v1/profiles", "{\"name\":\"P\",\"seniority\":\"JUNIOR\"}")
                .andExpect(status().isCreated()), "$.id");
        String contest = read(postJson(owner, "/api/v1/contests", "{\"name\":\"C\"}").andExpect(status().isCreated()), "$.id");
        getJson(newUser(), "/api/v1/contests/" + contest + "/prefill?profileId=" + profile).andExpect(status().isNotFound());
    }
}
