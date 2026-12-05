package com.teyatowers.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "auth_sessions")
public class AuthSession {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;
    @Column(name = "refresh_token_hash", nullable = false, unique = true, length = 64)
    private String refreshTokenHash;
    @Column(name = "expires_at", nullable = false)
    private String expiresAt;
    @Column(name = "revoked_at")
    private String revokedAt;
    @Column(name = "last_used_at", nullable = false)
    private String lastUsedAt;
    @Column(name = "created_at", nullable = false)
    private String createdAt;

    protected AuthSession() {}
    public AuthSession(String userId, String tokenHash, Instant expiry) {
        this.userId = userId;
        this.refreshTokenHash = tokenHash;
        this.expiresAt = expiry.toString();
    }
    @PrePersist void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
        String now = Instant.now().toString();
        if (createdAt == null) createdAt = now;
        lastUsedAt = now;
    }
    public String getId() { return id; }
    public String getUserId() { return userId; }
    public String getRefreshTokenHash() { return refreshTokenHash; }
    public String getExpiresAt() { return expiresAt; }
    public String getRevokedAt() { return revokedAt; }
    public void rotate(String hash, Instant expiry) {
        refreshTokenHash = hash;
        expiresAt = expiry.toString();
        lastUsedAt = Instant.now().toString();
    }
    public void revoke() { revokedAt = Instant.now().toString(); }
}
