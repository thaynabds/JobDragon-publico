package dev.jobdragon.common.web;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import dev.jobdragon.ApiTestSupport;

class ServerErrorAlertEndpointTest extends ApiTestSupport {

    @Test
    void answersWithoutLoginAndShowsNothingBesidesTheState() throws Exception {
        mvc.perform(get("/api/v1/publico/erros"))
                .andExpect(status().isOk())
                .andExpect(content().json("{\"status\":\"OK\"}", org.springframework.test.json.JsonCompareMode.STRICT));
    }
}
