package dev.jobdragon.assist;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import dev.jobdragon.ApiTestSupport;

/** Preenchimento pela extensão (issue #234): dados da vaga salva, do perfil que mais combina e do contato do perfil. */
class AssistPrefillTest extends ApiTestSupport {

    private static final String URL = "https://empresa.test/vagas/88";

    private String savedJob(String token) throws Exception {
        return read(postJson(token, "/api/v1/jobs", """
                {"source":"MANUAL","url":"%s","company":"Prefill SA","title":"Desenvolvedora Java",
                 "workMode":"REMOTE","requirements":[{"kind":"MANDATORY","text":"Java","skill":"Java","minYears":2}]}""".formatted(URL))
                .andExpect(status().isCreated()), "$.id");
    }

    @Test
    void prefillUsesTheSavedJobTheBestProfileAndTheProfileContactOnly() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/profiles", """
                {"name":"Java","seniority":"JUNIOR","workModes":["REMOTE"],"salaryExpectation":5000,"salaryCurrency":"BRL",
                 "salaryPeriod":"MONTHLY","noticePeriodDays":30,"city":"Recife","country":"BR",
                 "skills":[{"name":"Java","level":4,"years":1,"months":6}],
                 "options":{"socialName":"Nome Teste","contactEmail":"contato@teste.example","phone":"999999999"}}""");
        savedJob(token);

        postJson(token, "/api/v1/assist/prefill", "{\"url\":\"" + URL + "\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.company").value("Prefill SA"))
                .andExpect(jsonPath("$.name").value("Nome Teste"))
                .andExpect(jsonPath("$.email").value("contato@teste.example"))
                .andExpect(jsonPath("$.phone").value("999999999"))
                .andExpect(jsonPath("$.answers[?(@.category == 'salary')].answer").value(hasItem("5000 BRL (monthly)")))
                .andExpect(jsonPath("$.answers[?(@.category == 'experience')].answer").value(hasItem("1 ano, 6 meses")));
    }

    @Test
    void semNomeSocialOPrefillUsaONomeDaConta() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/profiles", "{\"name\":\"Java\",\"seniority\":\"JUNIOR\",\"skills\":[{\"name\":\"Java\",\"level\":3}]}");
        savedJob(token);

        // newUser() cadastra a conta com o nome "Pessoa Teste"; o perfil não tem nome social.
        postJson(token, "/api/v1/assist/prefill", "{\"url\":\"" + URL + "\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Pessoa Teste"));
    }

    private String jobWithSalary(String token, String url, String salary) throws Exception {
        return read(postJson(token, "/api/v1/jobs", """
                {"source":"MANUAL","url":"%s","company":"Faixa SA","title":"Desenvolvedora Java",
                 "workMode":"REMOTE",%s"requirements":[{"kind":"MANDATORY","text":"Java","skill":"Java","minYears":1}]}"""
                .formatted(url, salary)).andExpect(status().isCreated()), "$.id");
    }

    @Test
    void salaryFitsTheJobRangeAndDefaultsToItsMinimum() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/profiles", """
                {"name":"Java","seniority":"JUNIOR","salaryExpectation":5000,"salaryCurrency":"BRL","salaryPeriod":"MONTHLY",
                 "skills":[{"name":"Java","level":3}]}""");
        // Pretensão do perfil abaixo da faixa: sobe para o mínimo da vaga.
        jobWithSalary(token, "https://empresa.test/vagas/faixa-baixa",
                "\"salaryMin\":7000,\"salaryMax\":9000,\"salaryCurrency\":\"BRL\",\"salaryPeriod\":\"MONTH\",");
        postJson(token, "/api/v1/assist/prefill", "{\"url\":\"https://empresa.test/vagas/faixa-baixa\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answers[?(@.category == 'salary')].answer").value(hasItem("7000 BRL (monthly)")));
    }

    @Test
    void salaryAboveTheRangeIsCappedAtItsMaximum() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/profiles", """
                {"name":"Java","seniority":"JUNIOR","salaryExpectation":12000,"salaryCurrency":"BRL","salaryPeriod":"MONTHLY",
                 "skills":[{"name":"Java","level":3}]}""");
        jobWithSalary(token, "https://empresa.test/vagas/faixa-alta",
                "\"salaryMin\":7000,\"salaryMax\":9000,\"salaryCurrency\":\"BRL\",\"salaryPeriod\":\"MONTH\",");
        postJson(token, "/api/v1/assist/prefill", "{\"url\":\"https://empresa.test/vagas/faixa-alta\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answers[?(@.category == 'salary')].answer").value(hasItem("9000 BRL (monthly)")));
    }

    private void jobWithLevel(String token, String url, String seniority, String extra) throws Exception {
        postJson(token, "/api/v1/jobs", """
                {"source":"MANUAL","url":"%s","company":"Nivel SA","title":"Desenvolvedora Java","seniority":"%s",
                 "workMode":"REMOTE",%s"requirements":[{"kind":"MANDATORY","text":"Java","skill":"Java","minYears":1}]}"""
                .formatted(url, seniority, extra)).andExpect(status().isCreated());
    }

    /** Perfil com pretensão única e, opcionalmente, os mínimos mensais por nível (júnior e pleno). */
    private void profileWithMinimums(String token, String salary, String options) throws Exception {
        postJson(token, "/api/v1/profiles", """
                {"name":"Java","seniority":"JUNIOR","salaryExpectation":%s,"salaryCurrency":"BRL","salaryPeriod":"MONTHLY",
                 "skills":[{"name":"Java","level":3}],"options":{%s}}""".formatted(salary, options));
    }

    private void assertSalary(String token, String url, String esperado) throws Exception {
        postJson(token, "/api/v1/assist/prefill", "{\"url\":\"" + url + "\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answers[?(@.category == 'salary')].answer").value(hasItem(esperado)));
    }

    @Test
    void pleno_semFaixa_usaOMinimoMensalDoPerfilParaONivel() throws Exception {
        String token = newUser();
        profileWithMinimums(token, "2000", "\"minimoJuniorMensal\":2500,\"minimoPlenoMensal\":3500");
        jobWithLevel(token, "https://empresa.test/vagas/pleno-sem-faixa", "MID", "");
        assertSalary(token, "https://empresa.test/vagas/pleno-sem-faixa", "3500 BRL (monthly)");
    }

    @Test
    void junior_semFaixa_usaOMinimoDoNivelMesmoComPretensaoMaiorNoPerfil() throws Exception {
        String token = newUser();
        profileWithMinimums(token, "12000", "\"minimoJuniorMensal\":2500,\"minimoPlenoMensal\":3500");
        jobWithLevel(token, "https://empresa.test/vagas/junior-sem-faixa", "JUNIOR", "");
        assertSalary(token, "https://empresa.test/vagas/junior-sem-faixa", "2500 BRL (monthly)");
    }

    @Test
    void pleno_comFaixa_mantemOMinimoDoNivelDentroDaFaixa() throws Exception {
        String token = newUser();
        profileWithMinimums(token, "2000", "\"minimoJuniorMensal\":2500,\"minimoPlenoMensal\":3500");
        jobWithLevel(token, "https://empresa.test/vagas/pleno-faixa", "MID",
                "\"salaryMin\":4100,\"salaryMax\":5100,\"salaryCurrency\":\"BRL\",\"salaryPeriod\":\"MONTH\",");
        assertSalary(token, "https://empresa.test/vagas/pleno-faixa", "4100 BRL (monthly)");
    }

    @Test
    void semMinimoDefinidoNoPerfil_usaAPretensaoDoPerfil() throws Exception {
        String token = newUser();
        profileWithMinimums(token, "12000", "");
        jobWithLevel(token, "https://empresa.test/vagas/sem-minimo", "JUNIOR", "");
        assertSalary(token, "https://empresa.test/vagas/sem-minimo", "12000 BRL (monthly)");
    }

    @Test
    void vagaEmOutraMoeda_naoUsaOMinimoEmReais() throws Exception {
        String token = newUser();
        profileWithMinimums(token, "12000", "\"minimoJuniorMensal\":2500,\"minimoPlenoMensal\":3500");
        jobWithLevel(token, "https://empresa.test/vagas/cad", "JUNIOR",
                "\"country\":\"CA\",\"salaryCurrency\":\"CAD\",");
        assertSalary(token, "https://empresa.test/vagas/cad", "12000 BRL (monthly)");
    }

    @Test
    void extraProfileFieldsAreFilledWhenTheProfileHasThem() throws Exception {
        String token = newUser();
        postJson(token, "/api/v1/profiles", """
                {"name":"Java","seniority":"JUNIOR","currentTitle":"Analista","workModes":["REMOTE","HYBRID"],
                 "languages":[{"code":"en","level":"C1"}],
                 "options":{"socialName":"Thayná"},"websiteUrl":"https://site.example",
                 "skills":[{"name":"Java","level":3}]}""");
        jobWithSalary(token, "https://empresa.test/vagas/extras", "");
        postJson(token, "/api/v1/assist/prefill", "{\"url\":\"https://empresa.test/vagas/extras\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answers[?(@.category == 'current_title')].answer").value(hasItem("Analista")))
                .andExpect(jsonPath("$.answers[?(@.category == 'work_mode')].answer").value(hasItem("Remoto, Híbrido")))
                .andExpect(jsonPath("$.answers[?(@.category == 'languages')].answer").value(hasItem("EN (c1)")))
                .andExpect(jsonPath("$.answers[?(@.category == 'website')].answer").value(hasItem(startsWith("https://site.example"))));
    }

    @Test
    void anotherAccountsJobAndUnknownOrInvalidUrlsAreNotFoundOrRejected() throws Exception {
        String owner = newUser();
        postJson(owner, "/api/v1/profiles", "{\"name\":\"Java\",\"seniority\":\"JUNIOR\",\"skills\":[{\"name\":\"Java\",\"level\":3}]}");
        savedJob(owner);

        String other = newUser();
        postJson(other, "/api/v1/assist/prefill", "{\"url\":\"" + URL + "\"}").andExpect(status().isNotFound());
        postJson(owner, "/api/v1/assist/prefill", "{\"url\":\"https://empresa.test/vagas/outra\"}").andExpect(status().isNotFound());
        postJson(owner, "/api/v1/assist/prefill", "{\"url\":\"javascript:alert(1)\"}").andExpect(status().is4xxClientError());
    }
}
