package com.teyatowers.payment;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "payment_verification_events")
public class PaymentVerificationEvent {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "payment_submission_id", nullable = false, length = 36)
    private String paymentSubmissionId;
    @Column(name = "actor_user_id", nullable = false, length = 36)
    private String actorUserId;
    @Column(nullable = false, length = 20)
    private String action;
    @Column(length = 2000)
    private String remarks;
    @Column(name = "occurred_at", nullable = false)
    private String occurredAt;
    protected PaymentVerificationEvent() {}
    public PaymentVerificationEvent(String paymentId, String actorId, String action, String remarks) {
        paymentSubmissionId = paymentId;
        actorUserId = actorId;
        this.action = action;
        this.remarks = remarks;
    }
    @PrePersist void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
        if (occurredAt == null) occurredAt = Instant.now().toString();
    }
    public String getId() { return id; }
    public String getPaymentSubmissionId() { return paymentSubmissionId; }
    public String getActorUserId() { return actorUserId; }
    public String getAction() { return action; }
    public String getRemarks() { return remarks; }
    public String getOccurredAt() { return occurredAt; }
}
