package com.teyatowers.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "password_reset_otps")
public class PasswordResetOtp {
    @Id @Column(nullable=false, length=36) private String id;
    @Column(name="user_id", nullable=false, length=36) private String userId;
    @Column(name="otp_hash", nullable=false, length=64) private String otpHash;
    @Column(name="expires_at", nullable=false) private String expiresAt;
    @Column(nullable=false) private int attempts;
    @Column(name="consumed_at") private String consumedAt;
    @Column(name="created_at", nullable=false) private String createdAt;
    protected PasswordResetOtp() {}
    public PasswordResetOtp(String userId, String hash, Instant expiry) { this.userId=userId; this.otpHash=hash; this.expiresAt=expiry.toString(); }
    @PrePersist void create() { if(id==null) id=UUID.randomUUID().toString(); if(createdAt==null) createdAt=Instant.now().toString(); }
    public String getUserId(){return userId;} public String getOtpHash(){return otpHash;} public String getExpiresAt(){return expiresAt;}
    public int getAttempts(){return attempts;} public String getConsumedAt(){return consumedAt;} public String getCreatedAt(){return createdAt;}
    public void failAttempt(){attempts++;} public void consume(){consumedAt=Instant.now().toString();}
    public void invalidate(){consumedAt=Instant.now().toString();}
}
