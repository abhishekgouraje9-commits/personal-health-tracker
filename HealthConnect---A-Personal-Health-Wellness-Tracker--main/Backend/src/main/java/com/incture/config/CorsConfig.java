package com.incture.config;

import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {
    @Bean
    public CorsConfigurationSource corsConfigurationSource(@Value("${pht.origins}") String origins) {
        CorsConfiguration cors = new CorsConfiguration();
        List<String> allow = Arrays.stream(origins.split(",")).map(String::trim)
            .filter(s -> !s.isEmpty()).distinct().toList();
        if (allow.isEmpty() || allow.stream().anyMatch(s -> s.contains("*"))) {
            throw new IllegalArgumentException("Use explicit frontend origins in PHT_FRONTEND_ORIGINS");
        }
        cors.setAllowedOrigins(allow);
        cors.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS"));
        cors.setAllowedHeaders(List.of("Authorization","Content-Type","Accept","X-PHT-Client"));
        cors.setMaxAge(1800L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cors);
        return source;
    }
}
