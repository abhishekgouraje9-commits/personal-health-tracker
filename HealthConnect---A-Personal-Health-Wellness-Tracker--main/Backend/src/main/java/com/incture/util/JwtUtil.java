package com.incture.util;

import com.incture.entity.LoginSession;
import com.incture.repository.SessionRepository;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class JwtUtil {
    public static final int LIFETIME_SECONDS = 3600;
    private final SessionRepository sessions;
    private final Key key;
    private final JwtParser parser;

    public JwtUtil(@Value("${JWT_SECRET:}") String secret, Environment environment, SessionRepository sessions) {
        if (secret.isBlank() && !environment.matchesProfiles("demo")) {
            throw new IllegalStateException("Configure JWT_SECRET for persistent storage");
        }
        this.sessions = sessions;
        key = secret.isBlank() ? Keys.secretKeyFor(SignatureAlgorithm.HS256)
                : Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        parser = Jwts.parserBuilder().setSigningKey(key).requireIssuer("pht").build();
    }

    @Transactional
    public String issue(String email) {
        long now = System.currentTimeMillis();
        long expiry = now + 1000L * LIFETIME_SECONDS;
        String id = UUID.randomUUID().toString();
        sessions.prune(now);
        sessions.save(new LoginSession(id, email, expiry));
        return Jwts.builder().setIssuer("pht").setId(id).setSubject(email)
            .setIssuedAt(new Date(now)).setExpiration(new Date(expiry))
            .signWith(key, SignatureAlgorithm.HS256).compact();
    }

    public Claims validate(String jwt) {
        Claims claims = parser.parseClaimsJws(jwt).getBody();
        if (claims.getId() == null || claims.getSubject() == null ||
            !sessions.existsByIdAndEmail(claims.getId(), claims.getSubject())) {
            throw new JwtException("Session ended");
        }
        return claims;
    }

    public void revoke(String id) {
        sessions.deleteById(id);
    }
}
