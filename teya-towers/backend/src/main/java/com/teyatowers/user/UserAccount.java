package com.teyatowers.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class UserAccount {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private UserRole role;
    @Column(nullable = false, length = 80)
    private String username;
    @Column(nullable = false, unique = true, length = 320)
    private String email;
    @Column(unique = true, length = 32)
    private String phone;
    @Column(name = "password_hash")
    private String passwordHash;
    @Column(name = "full_name", nullable = false, length = 200)
    private String fullName;
    @Enumerated(EnumType.STRING) @Column(name = "account_status", nullable = false, length = 20)
    private AccountStatus accountStatus;
    @Column(name = "created_at", nullable = false)
    private String createdAt;
    @Column(name = "updated_at", nullable = false)
    private String updatedAt;
    @Column(name = "last_login_at")
    private String lastLoginAt;
    @Column(name = "password_change_required", nullable = false)
    private boolean passwordChangeRequired;
    @Column(name = "deleted_at")
    private String deletedAt;

    protected UserAccount() {}

    public UserAccount(UserRole role, String username, String email, String fullName, String passwordHash, AccountStatus status) {
        this.role = role;
        this.username = username.trim();
        this.email = email.trim().toLowerCase();
        this.fullName = fullName.trim();
        this.passwordHash = passwordHash;
        this.accountStatus = status;
    }

    @PrePersist void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
        String now = Instant.now().toString();
        if (createdAt == null) createdAt = now;
        updatedAt = now;
    }
    @PreUpdate void onUpdate() { updatedAt = Instant.now().toString(); }

    public String getId() { return id; }
    public UserRole getRole() { return role; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getFullName() { return fullName; }
    public String getPasswordHash() { return passwordHash; }
    public AccountStatus getAccountStatus() { return accountStatus; }
    public String getLastLoginAt() { return lastLoginAt; }
    public void setLastLoginAt(String value) { lastLoginAt = value; }
    public boolean isPasswordChangeRequired() { return passwordChangeRequired; }
    public String getDeletedAt() { return deletedAt; }
    public void requirePasswordChange() { passwordChangeRequired = true; }
    public void activate() { accountStatus = AccountStatus.ACTIVE; }
    public void setEmail(String value) { email = value.trim().toLowerCase(); }
    public void setFullName(String value) { fullName = value.trim(); }
    public void setPhone(String value) { phone = value == null || value.isBlank() ? null : value.trim(); }
    public void setPasswordHash(String value) { passwordHash = value; passwordChangeRequired = false; }
    public void setTemporaryPasswordHash(String value) { passwordHash = value; passwordChangeRequired = true; }
    public void softDelete() { accountStatus = AccountStatus.DISABLED; deletedAt = Instant.now().toString(); }
}
