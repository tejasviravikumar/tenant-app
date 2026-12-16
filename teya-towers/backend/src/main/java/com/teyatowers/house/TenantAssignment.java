package com.teyatowers.house;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "tenant_assignments")
public class TenantAssignment {
    @Id @Column(nullable = false, length = 36)
    private String id;
    @Column(name = "house_code", nullable = false, length = 8)
    private String houseCode;
    @Column(name = "tenant_user_id", nullable = false, length = 36)
    private String tenantUserId;
    @Column(name = "move_in_date", nullable = false)
    private String moveInDate;
    @Column(name = "security_deposit_paise", nullable = false)
    private long securityDepositPaise;
    @Column(name = "monthly_rent_paise", nullable = false)
    private long monthlyRentPaise;
    @Column(name = "effective_end_date")
    private String effectiveEndDate;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 12)
    private AssignmentStatus status;
    @Column(name = "created_at", nullable = false)
    private String createdAt;
    protected TenantAssignment() {}
    public TenantAssignment(String houseCode, String tenantUserId, String moveInDate, long securityDepositPaise, long monthlyRentPaise) {
        this.id = UUID.randomUUID().toString();
        this.houseCode = houseCode;
        this.tenantUserId = tenantUserId;
        this.moveInDate = moveInDate;
        this.securityDepositPaise = securityDepositPaise;
        this.monthlyRentPaise = monthlyRentPaise;
        this.status = AssignmentStatus.ACTIVE;
        this.createdAt = Instant.now().toString();
    }
    public String getId() { return id; }
    public String getHouseCode() { return houseCode; }
    public String getTenantUserId() { return tenantUserId; }
    public String getMoveInDate() { return moveInDate; }
    public long getSecurityDepositPaise() { return securityDepositPaise; }
    public long getMonthlyRentPaise() { return monthlyRentPaise; }
    public void updateMonthlyRent(long value) { monthlyRentPaise = value; }
    public AssignmentStatus getStatus() { return status; }
    public void end(String date) { status = AssignmentStatus.ENDED; effectiveEndDate = date; }
}
