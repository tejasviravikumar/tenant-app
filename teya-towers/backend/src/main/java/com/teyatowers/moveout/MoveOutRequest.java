package com.teyatowers.moveout;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "move_out_requests")
public class MoveOutRequest {
    @Id
    @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "assignment_id", nullable = false, length = 36)
    private String assignmentId;
    @Column(name = "tenant_user_id", nullable = false, length = 36)
    private String tenantUserId;
    @Column(name = "requested_date", nullable = false, length = 10)
    private String requestedDate;
    @Column(length = 2000)
    private String reason;
    @Column(nullable = false, length = 12)
    private String status;
    @Column(name = "created_at", nullable = false, length = 40)
    private String createdAt;

    protected MoveOutRequest() {}

    public MoveOutRequest(String assignmentId, String tenantUserId, String requestedDate, String reason) {
        this.id = UUID.randomUUID().toString();
        this.assignmentId = assignmentId;
        this.tenantUserId = tenantUserId;
        this.requestedDate = requestedDate;
        this.reason = reason;
        this.status = "PENDING";
        this.createdAt = Instant.now().toString();
    }

    public String getId() { return id; }
    public String getAssignmentId() { return assignmentId; }
    public String getTenantUserId() { return tenantUserId; }
    public String getRequestedDate() { return requestedDate; }
    public String getReason() { return reason; }
    public String getStatus() { return status; }
    public String getCreatedAt() { return createdAt; }
}
