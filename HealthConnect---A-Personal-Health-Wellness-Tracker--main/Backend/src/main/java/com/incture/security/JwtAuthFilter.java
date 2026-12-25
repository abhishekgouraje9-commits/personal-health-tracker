package com.incture.security;

import com.incture.service.CustomUserDetailsService;
import com.incture.util.JwtUtil;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    public static final String COOKIE = "__Host-pht";
    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService users;

    public JwtAuthFilter(JwtUtil jwtUtil, CustomUserDetailsService users) {
        this.jwtUtil = jwtUtil;
        this.users = users;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        return switch (req.getRequestURI()) {
            case "/auth/login", "/auth/register", "/healthz" -> true;
            default -> "OPTIONS".equals(req.getMethod());
        };
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        Cookie cookie = WebUtils.getCookie(req, COOKIE);
        String token = null;
        if (header != null && header.startsWith("Bearer ")) {
            token = header.substring(7);
        } else if (cookie != null) {
            // Browser requests must go through our same-origin client. Cross-site forms
            // cannot add this header and cross-origin scripts must pass the CORS allowlist.
            if (!"web".equals(req.getHeader("X-PHT-Client"))) {
                res.setStatus(403);
                return;
            }
            token = cookie.getValue();
        }
        if (token != null) {
            try {
                var claims = jwtUtil.validate(token);
                var user = users.loadUserByUsername(claims.getSubject());
                var authentication = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                req.setAttribute("sessionId", claims.getId());
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (JwtException | IllegalArgumentException | UsernameNotFoundException invalid) {
                SecurityContextHolder.clearContext();
                res.setStatus(401);
                return;
            }
        }
        chain.doFilter(req, res);
    }
}
