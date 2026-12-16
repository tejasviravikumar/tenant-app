package com.teyatowers.rent;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "rent_records")
public class RentRecord {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "assignment_id", nullable = false, length = 36)
    private String assignmentId;
    @Column(name = "billing_period", nullable = false, length = 10)
    private String billingPeriod;
    @Column(name = "amount_due_paise", nullable = false)
    private long amountDuePaise;
    @Column(name = "maintenance_amount_paise", nullable = false)
    private long maintenanceAmountPaise;
    @Column(name = "amount_paid_paise", nullable = false)
    private long amountPaidPaise;
    @Column(nullable = false, length = 3)
    private String currency;
    @Column(name = "due_date", nullable = false, length = 10)
    private String dueDate;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 12)
    private RentStatus status;
    @Column(name = "created_at", nullable = false)
    private String createdAt;
    @Column(name = "updated_at", nullable = false)
    private String updatedAt;
    protected RentRecord() {}
    public RentRecord(String assignmentId, String billingPeriod, long rentAmountPaise, long maintenanceAmountPaise, String dueDate) {
        this.id = UUID.randomUUID().toString();
        this.assignmentId = assignmentId;
        this.billingPeriod = billingPeriod;
        this.maintenanceAmountPaise = maintenanceAmountPaise;
        this.amountDuePaise = rentAmountPaise + maintenanceAmountPaise;
        this.amountPaidPaise = 0;
        this.currency = "INR";
        this.dueDate = dueDate;
        this.status = RentStatus.PENDING;
        this.createdAt = Instant.now().toString();
        this.updatedAt = this.createdAt;
    }
    public String getId() { return id; }
    public String getAssignmentId() { return assignmentId; }
    public String getBillingPeriod() { return billingPeriod; }
    public long getAmountDuePaise() { return amountDuePaise; }
    public long getMaintenanceAmountPaise() { return maintenanceAmountPaise; }
    public long getRentAmountPaise() { return amountDuePaise - maintenanceAmountPaise; }
    public long getAmountPaidPaise() { return amountPaidPaise; }
    public String getCurrency() { return currency; }
    public String getDueDate() { return dueDate; }
    public RentStatus getStatus() { return status; }
    public long balancePaise() { return Math.max(0, amountDuePaise - amountPaidPaise); }
    public void updateRent(long rentAmountPaise, String dueDate, String now) {
        if (status != RentStatus.PENDING) throw new IllegalStateException("Only pending rent records can be edited.");
        this.amountDuePaise = rentAmountPaise + maintenanceAmountPaise;
        this.dueDate = dueDate;
        this.updatedAt = now;
    }
    public void markPaid(String now) { amountPaidPaise = amountDuePaise; status = RentStatus.PAID; updatedAt = now; }
}
