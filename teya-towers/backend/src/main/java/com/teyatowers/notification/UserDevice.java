package com.teyatowers.notification;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "user_devices")
public class UserDevice {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;
    @Column(name = "expo_push_token", nullable = false, unique = true, length = 256)
    private String expoPushToken;
    @Column(nullable = false, length = 10)
    private String platform;
    @Column(nullable = false)
    private boolean active = true;
    @Column(name = "created_at", nullable = false)
    private String createdAt;
    @Column(name = "updated_at", nullable = false)
    private String updatedAt;
    protected UserDevice() {}
    public UserDevice(String userId, String token, String platform) {
        this.userId = userId;
        this.expoPushToken = token;
        this.platform = platform;
    }
    @PrePersist void onCreate() { if (id == null) id = UUID.randomUUID().toString(); String now = Instant.now().toString(); createdAt = now; updatedAt = now; }
    @PreUpdate void onUpdate() { updatedAt = Instant.now().toString(); }
    public String getId() { return id; }
    public String getUserId() { return userId; }
    public String getExpoPushToken() { return expoPushToken; }
    public boolean isActive() { return active; }
    public void update(String userId, String platform) { this.userId = userId; this.platform = platform; active = true; }
    public void deactivate() { active = false; }
}
