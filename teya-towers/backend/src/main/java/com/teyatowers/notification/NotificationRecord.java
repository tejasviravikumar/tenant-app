package com.teyatowers.notification;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "notifications")
public class NotificationRecord {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "recipient_user_id", nullable = false, length = 36)
    private String recipientUserId;
    @Column(nullable = false, length = 40)
    private String category;
    @Column(nullable = false, length = 200)
    private String title;
    @Column(nullable = false, length = 2200)
    private String body;
    @Column(name = "resource_type", length = 40)
    private String resourceType;
    @Column(name = "resource_id", length = 36)
    private String resourceId;
    @Column(name = "read_at")
    private String readAt;
    @Column(name = "created_at", nullable = false)
    private String createdAt;

    protected NotificationRecord() {}
    public NotificationRecord(String recipientUserId, String category, String title, String body, String resourceType, String resourceId) {
        this.recipientUserId = recipientUserId;
        this.category = category;
        this.title = title;
        this.body = body;
        this.resourceType = resourceType;
        this.resourceId = resourceId;
    }
    @PrePersist void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
        if (createdAt == null) createdAt = Instant.now().toString();
    }
    public String getId() { return id; }
    public String getRecipientUserId() { return recipientUserId; }
    public String getCategory() { return category; }
    public String getTitle() { return title; }
    public String getBody() { return body; }
    public String getResourceType() { return resourceType; }
    public String getResourceId() { return resourceId; }
    public String getReadAt() { return readAt; }
    public String getCreatedAt() { return createdAt; }
    public void markRead() { if (readAt == null) readAt = Instant.now().toString(); }
}
