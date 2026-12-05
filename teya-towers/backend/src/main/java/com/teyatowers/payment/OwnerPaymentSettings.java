package com.teyatowers.payment;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity @Table(name = "owner_payment_settings")
public class OwnerPaymentSettings {
    @Id @Column(name = "singleton_id")
    private Integer singletonId;
    @Column(name = "owner_user_id", nullable = false, length = 36)
    private String ownerUserId;
    @Column(name = "upi_id")
    private String upiId;
    @Column(name = "qr_object_key")
    private String qrObjectKey;
    @Column(name = "updated_at", nullable = false)
    private String updatedAt;

    protected OwnerPaymentSettings() {}
    public OwnerPaymentSettings(String ownerUserId, String upiId, String qrObjectKey) {
        singletonId = 1;
        this.ownerUserId = ownerUserId;
        this.upiId = upiId;
        this.qrObjectKey = qrObjectKey;
    }
    @PrePersist @PreUpdate void updateTimestamp() { updatedAt = Instant.now().toString(); }
    public String getOwnerUserId() { return ownerUserId; }
    public String getUpiId() { return upiId; }
    public String getQrObjectKey() { return qrObjectKey; }
    public void replaceQr(String objectKey, String upiId) { this.qrObjectKey = objectKey; this.upiId = upiId; }
}
