package com.teyatowers.audit;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "audit_events")
public class AuditEvent {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "actor_user_id", length = 36)
    private String actorUserId;
    @Column(nullable = false, length = 120)
    private String action;
    @Column(name = "entity_type", nullable = false, length = 50)
    private String entityType;
    @Column(name = "entity_id", nullable = false, length = 36)
    private String entityId;
    @Column(name = "details_json", nullable = false)
    private String detailsJson = "{}";
    @Column(name = "occurred_at", nullable = false)
    private String occurredAt;
    protected AuditEvent() {}
    public AuditEvent(String actorUserId, String action, String entityType, String entityId, String detailsJson) {
        this.actorUserId = actorUserId;
        this.action = action;
        this.entityType = entityType;
        this.entityId = entityId;
        this.detailsJson = detailsJson == null ? "{}" : detailsJson;
    }
    @PrePersist void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
        if (occurredAt == null) occurredAt = Instant.now().toString();
    }
}
