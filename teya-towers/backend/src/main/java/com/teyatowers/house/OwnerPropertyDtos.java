package com.teyatowers.house;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.FutureOrPresent;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class OwnerPropertyDtos {
    private OwnerPropertyDtos() {}

    public record Property(List<HouseView> houses, List<PendingTenant> pendingTenants) {}
    public record HouseView(String houseCode, String floorLabel, String positionLabel, String tenantId,
                            String tenantName, String tenantEmail, String tenantPhone, String moveInDate,
                            String billingPeriod, BigDecimal rentAmount, BigDecimal maintenanceCharge,
                            BigDecimal amountDue, BigDecimal amountPaid, BigDecimal balance, String dueDate,
                            BigDecimal securityDepositAmount) {}
    public record PendingTenant(String id, String username, String fullName, String email, String phone) {}
    public record ApprovalRequest(@NotBlank @Pattern(regexp="FF1|FF2|SF2|GF1|GF2") String houseCode,
                                 @NotNull @DecimalMin("0.00") @Digits(integer=10, fraction=2) BigDecimal securityDepositAmount,
                                 @NotNull @DecimalMin("0.01") @Digits(integer=10, fraction=2) BigDecimal monthlyRent,
                                 @NotNull @FutureOrPresent LocalDate dueDate) {}
    public record RentUpdateRequest(@NotNull @DecimalMin("0.01") @Digits(integer=10, fraction=2) BigDecimal monthlyRent,
                                   @NotNull @FutureOrPresent LocalDate dueDate) {}
}
