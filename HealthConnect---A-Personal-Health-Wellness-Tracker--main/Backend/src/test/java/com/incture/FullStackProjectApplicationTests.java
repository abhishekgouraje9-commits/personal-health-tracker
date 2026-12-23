package com.incture;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ActiveProfiles("demo")
@SpringBootTest(properties={"pht.origins=https://personal-health-tracker-eight.vercel.app"})
@AutoConfigureMockMvc
class FullStackProjectApplicationTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    @Test void healthAndPreflight() throws Exception {
        mvc.perform(get("/healthz")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("up"));
        String origin="https://personal-health-tracker-eight.vercel.app";
        mvc.perform(options("/auth/login").header("Origin",origin)
            .header("Access-Control-Request-Method","POST")
            .header("Access-Control-Request-Headers","authorization,content-type"))
            .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin",origin));
    }

    @Test @Transactional void signupLoginProfileAndWater() throws Exception {
        String email = UUID.randomUUID()+"@example.invalid";
        String password = UUID.randomUUID().toString();
        var form=Map.of("email",email,"password",password,"name","Test Player",
                "age",30,"height",68,"weight",70,"gender","Other");
        mvc.perform(post("/auth/register").contentType("application/json")
            .content(json.writeValueAsBytes(form))).andExpect(status().isOk());
        var response=mvc.perform(post("/auth/login").contentType("application/json")
            .content(json.writeValueAsBytes(Map.of("email",email,"password",password))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.token").isNotEmpty())
            .andReturn().getResponse();
        var bearer="Bearer "+json.readTree(response.getContentAsString()).get("token").asText();
        mvc.perform(get("/user/me").header("Authorization",bearer))
            .andExpect(status().isOk()).andExpect(jsonPath("$.email").value(email))
            .andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(post("/water").header("Authorization",bearer).contentType("application/json")
            .content(json.writeValueAsBytes(Map.of("intakeDate","2026-05-02","amountInLiters",1.25))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.id").isNumber());
        mvc.perform(get("/water").header("Authorization",bearer))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].amountInLiters").value(1.25));
        mvc.perform(get("/analytics/water-intake?month=2026-05").header("Authorization",bearer))
            .andExpect(status().isOk()).andExpect(jsonPath("$[0].waterLiters").value(1.25));
    }
}
