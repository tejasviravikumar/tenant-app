package com.teyatowers.payment;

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

@Entity @Table(name = "payment_submissions")
public class PaymentSubmission {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "rent_record_id", nullable = false, length = 36)
    private String rentRecordId;
    @Column(name = "tenant_user_id", nullable = false, length = 36)
    private String tenantUserId;
    @Column(name = "amount_paise", nullable = false)
    private long amountPaise;
    @Column(name = "paid_on", nullable = false, length = 10)
    private String paidOn;
    @Column(name = "proof_object_key", nullable = false)
    private String proofObjectKey;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 12)
    private PaymentStatus status;
    @Column(name = "submitted_at", nullable = false)
    private String submittedAt;
    @Column(name = "reviewed_by_user_id", length = 36)
    private String reviewedByUserId;
    @Column(name = "reviewed_at")
    private String reviewedAt;
    @Column(name = "owner_remarks")
    private String ownerRemarks;
    @Column(name = "rejection_reason")
    private String rejectionReason;
    @Column(name = "created_at", nullable = false)
    private String createdAt;
    @Column(name = "updated_at", nullable = false)
    private String updatedAt;

    protected PaymentSubmission() {}
    public PaymentSubmission(String id, String rentRecordId, String tenantUserId, long amountPaise,
                             String paidOn, String proofObjectKey) {
        this.id = id;
        this.rentRecordId = rentRecordId;
        this.tenantUserId = tenantUserId;
        this.amountPaise = amountPaise;
        this.paidOn = paidOn;
        this.proofObjectKey = proofObjectKey;
        this.status = PaymentStatus.PENDING;
    }
    @PrePersist void onCreate() {
        String now = Instant.now().toString();
        if (id == null) id = UUID.randomUUID().toString();
        if (submittedAt == null) submittedAt = now;
        if (createdAt == null) createdAt = now;
        updatedAt = now;
    }
    @PreUpdate void onUpdate() { updatedAt = Instant.now().toString(); }

    public String getId() { return id; }
    public String getRentRecordId() { return rentRecordId; }
    public String getTenantUserId() { return tenantUserId; }
    public long getAmountPaise() { return amountPaise; }
    public String getPaidOn() { return paidOn; }
    public String getProofObjectKey() { return proofObjectKey; }
    public PaymentStatus getStatus() { return status; }
    public String getSubmittedAt() { return submittedAt; }
    public String getReviewedByUserId() { return reviewedByUserId; }
    public String getReviewedAt() { return reviewedAt; }
    public String getOwnerRemarks() { return ownerRemarks; }
    public String getRejectionReason() { return rejectionReason; }
}
