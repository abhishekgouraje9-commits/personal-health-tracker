package com.incture.controller;

import com.incture.dto.*;
import com.incture.entity.User;
import com.incture.repository.UserRepository;
import com.incture.security.JwtAuthFilter;
import com.incture.security.LoginLimits;
import com.incture.util.JwtUtil;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.*;
import org.springframework.security.authentication.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final UserRepository users;
    private final AuthenticationManager authentication;
    private final JwtUtil jwt;
    private final PasswordEncoder passwords;
    private final LoginLimits limits;

    public AuthController(UserRepository users, AuthenticationManager authentication, JwtUtil jwt,
                          PasswordEncoder passwords, LoginLimits limits) {
        this.users = users;
        this.authentication = authentication;
        this.jwt = jwt;
        this.passwords = passwords;
        this.limits = limits;
    }

    private ResponseEntity<?> limited() {
        return ResponseEntity.status(429).header("Retry-After", "60")
            .body(Map.of("message", "Too many requests. Try again in a minute."));
    }

    private String sessionCookie(String token, int seconds) {
        return ResponseCookie.from(JwtAuthFilter.COOKIE, token).httpOnly(true).secure(true)
            .sameSite("Strict").path("/").maxAge(seconds).build().toString();
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest data) {
        String email = data.getEmail().toLowerCase(Locale.ROOT);
        if (!limits.allow(email)) return limited();
        if (data.getPassword().getBytes(StandardCharsets.UTF_8).length > 72)
            return ResponseEntity.badRequest().body(Map.of("message","Password must fit within 72 bytes."));
        if (users.findByEmail(email).isPresent())
            return ResponseEntity.status(409).body(Map.of("message","Email already registered."));
        users.save(new User(data.getName().trim(), email, passwords.encode(data.getPassword()),
            data.getAge(), data.getHeight(), data.getWeight(), data.getGender()));
        return ResponseEntity.ok(Map.of("message","User registered successfully."));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest data,
            @RequestHeader(value="X-PHT-Client", required=false) String client) {
        String email = data.getEmail().toLowerCase(Locale.ROOT);
        if (!limits.allow(email)) return limited();
        try {
            authentication.authenticate(new UsernamePasswordAuthenticationToken(email, data.getPassword()));
        } catch (AuthenticationException failure) {
            return ResponseEntity.status(401).body(Map.of("message","Invalid email or password."));
        }
        String token = jwt.issue(email);
        if ("web".equals(client)) {
            return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, sessionCookie(token, JwtUtil.LIFETIME_SECONDS))
                    .body(Map.of("authenticated", true));
        }
        return ResponseEntity.ok(new AuthResponse(token));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestAttribute String sessionId) {
        jwt.revoke(sessionId);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, sessionCookie("",0)).build();
    }
}
