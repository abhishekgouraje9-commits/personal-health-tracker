package com.incture.security;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Component;

// Single-instance limits. Count by account and cap total requests without trusting forwarded IPs.
@Component
public final class LoginLimits {
    private final Map<String,Integer> counts = new HashMap<>();
    private long minute;
    private int total;

    public synchronized boolean allow(String email) {
        long now = System.currentTimeMillis() / 60000;
        if (minute != now) {
            counts.clear();
            total = 0;
            minute = now;
        }
        return ++total <= 100 && counts.merge(email.trim().toLowerCase(Locale.ROOT), 1, Integer::sum) <= 10;
    }
}
