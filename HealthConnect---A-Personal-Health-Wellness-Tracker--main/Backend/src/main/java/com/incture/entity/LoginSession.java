package com.incture.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "login_sessions")
public class LoginSession {
    @Id @Column(length=36)
    private String id;
    @Column(nullable=false)
    private String email;
    private long expiresAt;

    protected LoginSession() {}
    public LoginSession(String id, String email, long expiresAt) {
        this.id = id;
        this.email = email;
        this.expiresAt = expiresAt;
    }
}
