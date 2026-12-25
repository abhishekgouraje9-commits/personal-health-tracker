package com.incture;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.incture.security.JwtAuthFilter;
import com.incture.security.LoginLimits;
import com.incture.service.DailyFoodIntakeService;
import jakarta.servlet.http.Cookie;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ActiveProfiles("demo")
@SpringBootTest(properties={"pht.origins=https://personal-health-tracker-eight.vercel.app"})
@AutoConfigureMockMvc
@Transactional
class IntegrationTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    static final String DATE = "2026-12-25";

    Cookie login() throws Exception {
        String email = UUID.randomUUID()+"@example.invalid";
        String password = UUID.randomUUID().toString();
        var data = Map.of("email", email, "password", password, "name","Demo", "age",30,
                          "height",68,"weight",70,"gender","Other");
        send("/auth/register",data,null).andExpect(status().isOk());
        var result = send("/auth/login", Map.of("email",email,"password",password), null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.authenticated").value(true))
                .andExpect(jsonPath("$.token").doesNotExist()).andReturn().getResponse();
        String cookie = result.getHeader("Set-Cookie");
        assertTrue(cookie.contains("HttpOnly") && cookie.contains("Secure") && cookie.contains("SameSite=Strict"));
        return new Cookie(JwtAuthFilter.COOKIE, cookie.split(";",2)[0].split("=",2)[1]);
    }

    ResultActions send(String path, Object body, Cookie cookie) throws Exception {
        var request = post(path).header("X-PHT-Client","web")
            .contentType("application/json").content(json.writeValueAsBytes(body));
        if (cookie != null) request.cookie(cookie);
        return mvc.perform(request);
    }

    ResultActions read(String path, Cookie cookie) throws Exception {
        return mvc.perform(get(path).cookie(cookie).header("X-PHT-Client","web"));
    }

    @Test void sessionsAndValidation() throws Exception {
        var user = login();
        read("/user/me",user).andExpect(status().isOk()).andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(post("/auth/logout").cookie(user)).andExpect(status().isForbidden());
        send("/water",Map.of("intakeDate",DATE,"amountInLiters",-1),user).andExpect(status().isBadRequest());
        send("/auth/logout",Map.of(),user).andExpect(status().isNoContent());
        read("/user/me",user).andExpect(status().isUnauthorized());
        mvc.perform(get("/user/me")).andExpect(status().isUnauthorized());
    }

    @Test void activitiesArePrivate() throws Exception {
        var user = login();
        var activity = Map.of("activityDate",DATE,"stepsTaken",567,"workoutType","Walk",
                              "durationMinutes",20,"caloriesBurned",40);
        var saved = send("/activity",activity,user).andExpect(status().isOk()).andReturn().getResponse();
        var id = json.readTree(saved.getContentAsString()).get("id").asLong();
        read("/activity/byDate?date="+DATE,user).andExpect(jsonPath("$[0].stepsTaken").value(567));
        var other = login();
        read("/activity",other).andExpect(jsonPath("$.length()").value(0));
        read("/activity/"+id,other).andExpect(status().isForbidden());
        mvc.perform(delete("/activity/"+id).header("X-PHT-Client","web").cookie(other))
            .andExpect(status().isForbidden());
        read("/activity/"+id,user).andExpect(status().isOk());
    }

    @Test void mealsUseCatalogAndDateFilter() throws Exception {
        var user = login();
        read("/food-intake/catalog",user).andExpect(jsonPath("$.length()").value(20));
        for (var food : DailyFoodIntakeService.CATALOG) {
            var data = Map.of("intakeDate",DATE,food.meal()+"Foods",List.of(food.label()),
                               food.meal()+"Qty",List.of(2));
            send("/food-intake", data, user).andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCalories").value(2.0*food.cal()))
                .andExpect(jsonPath("$.totalProtein").value(2*food.protein()));
        }
        read("/food-intake/by-date?date="+DATE,user).andExpect(jsonPath("$.length()").value(20));
        read("/food-intake/by-date?date=2026-12-24",user).andExpect(jsonPath("$.length()").value(0));
        send("/food-intake", Map.of("intakeDate",DATE,"lunchFoods",List.of("Rajma"),
             "lunchQty",List.of()), user).andExpect(status().isBadRequest());
    }

    @Test void sleepMoodGoalsAndCsv() throws Exception {
        var user = login();
        send("/sleep",Map.of("sleepDate",DATE,"sleepStartTime","23:00","sleepEndTime","07:00",
             "qualityRating",4,"notes","Rest, quiet"),user).andExpect(jsonPath("$.sleepHours").value(8.0));
        send("/mood",Map.of("entryDate",DATE,"moodRating",4,"notes","A good day"),user)
            .andExpect(status().isOk());
        read("/analytics/sleep-summary?month=2026-12",user).andExpect(jsonPath("$[0].sleepHours").value(8.0));
        read("/analytics/mood?month=2026-12",user).andExpect(jsonPath("$[0].moodRating").value(4));
        send("/progress", Map.of("date",DATE,"stepsTaken",100,"targetSteps",200,
             "outOfCaloriesBurned",1000,"outOfWorkoutTime",60),user).andExpect(status().isOk());
        read("/progress?type=daily&today="+DATE,user).andExpect(jsonPath("$.daily.stepsTaken").value(100));
        var csv=read("/export/all",user).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertTrue(csv.contains("\"Rest, quiet\"") && csv.contains("A good day") && csv.contains("Daily Progress"));
        assertFalse(read("/export/all",login()).andReturn().getResponse().getContentAsString().contains("A good day"));
    }

    @Test void limitsArePerAccount() {
        var limits = new LoginLimits();
        for(int i=0;i<10;i++) assertTrue(limits.allow("a@example.invalid"));
        assertFalse(limits.allow("A@example.invalid"));
        assertTrue(limits.allow("b@example.invalid"));
    }
}
