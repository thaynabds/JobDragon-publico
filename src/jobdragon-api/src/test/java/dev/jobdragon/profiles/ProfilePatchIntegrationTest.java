package dev.jobdragon.profiles;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import dev.jobdragon.ApiTestSupport;

/** Atualização parcial de perfil (PATCH): só os campos enviados mudam; a versão protege contra edição antiga. */
class ProfilePatchIntegrationTest extends ApiTestSupport {

    private String criar(String token, String name) throws Exception {
        return read(postJson(token, "/api/v1/profiles", """
                {"name":"%s","seniority":"JUNIOR","headline":"Título original","desiredTitles":["Desenvolvedora Java"]}"""
                .formatted(name)).andExpect(status().isCreated()), "$.id");
    }

    private long versao(String token, String id) throws Exception {
        return Long.parseLong(read(getJson(token, "/api/v1/profiles/" + id), "$.version"));
    }

    private org.springframework.test.web.servlet.ResultActions patchJson(String token, String id, String json) throws Exception {
        return mvc.perform(auth(patch("/api/v1/profiles/" + id), token)
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void changesOnlyTheSentFieldsAndKeepsTheRest() throws Exception {
        String token = newUser();
        String id = criar(token, "Perfil parcial");
        long v = versao(token, id);

        patchJson(token, id, """
                {"version":%d,"headline":"Novo título"}""".formatted(v))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headline").value("Novo título"))
                .andExpect(jsonPath("$.name").value("Perfil parcial"))
                .andExpect(jsonPath("$.desiredTitles[0]").value("Desenvolvedora Java"))
                .andExpect(jsonPath("$.seniority").value("JUNIOR"));
    }

    @Test
    void stalePatchIsRefusedWithConflict() throws Exception {
        String token = newUser();
        String id = criar(token, "Perfil antigo");
        long v = versao(token, id);
        patchJson(token, id, """
                {"version":%d,"city":"Recife"}""".formatted(v)).andExpect(status().isOk());

        patchJson(token, id, """
                {"version":%d,"city":"Salvador"}""".formatted(v)).andExpect(status().isConflict());
    }

    @Test
    void missingVersionIsRejected() throws Exception {
        String token = newUser();
        String id = criar(token, "Perfil sem versão");

        patchJson(token, id, """
                {"headline":"Sem versão"}""").andExpect(status().isBadRequest());
    }

    @Test
    void blankNameIsRejectedAndDuplicateNameConflicts() throws Exception {
        String token = newUser();
        String a = criar(token, "Perfil A");
        String b = criar(token, "Perfil B");

        patchJson(token, b, """
                {"version":%d,"name":"   "}""".formatted(versao(token, b))).andExpect(status().isBadRequest());
        patchJson(token, b, """
                {"version":%d,"name":"perfil a"}""".formatted(versao(token, b))).andExpect(status().isConflict());
        patchJson(token, a, """
                {"version":%d,"name":"Perfil A renomeado"}""".formatted(versao(token, a)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Perfil A renomeado"));
    }

    @Test
    void invalidAreaIsRejected() throws Exception {
        String token = newUser();
        String id = criar(token, "Perfil com área inválida");

        patchJson(token, id, """
                {"version":%d,"areas":["codigo-que-nao-existe"]}""".formatted(versao(token, id)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void emptyTextClearsOptionalField() throws Exception {
        String token = newUser();
        String id = criar(token, "Perfil que limpa");

        patchJson(token, id, """
                {"version":%d,"headline":""}""".formatted(versao(token, id)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headline").value(nullValue()));
    }

    @Test
    void anotherUsersProfileIsNotFound() throws Exception {
        String dono = newUser();
        String outro = newUser();
        String id = criar(dono, "Perfil do dono");

        patchJson(outro, id, """
                {"version":%d,"headline":"Invasão"}""".formatted(versao(dono, id)))
                .andExpect(status().isNotFound());
    }
}
