package com.teyatowers.house;

import com.teyatowers.common.ApiException;
import com.teyatowers.notification.NotificationService;
import com.teyatowers.rent.RentRecord;
import com.teyatowers.rent.RentRecordRepository;
import com.teyatowers.user.AccountStatus;
import com.teyatowers.user.UserAccount;
import com.teyatowers.user.UserAccountRepository;
import com.teyatowers.user.TenantCredentialService;
import com.teyatowers.user.UserRole;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OwnerPropertyService {
    private final HouseRepository houses;
    private final TenantAssignmentRepository assignments;
    private final RentRecordRepository rentRecords;
    private final UserAccountRepository users;
    private final NotificationService notifications;
    private final TenantCredentialService tenantCredentials;

    public OwnerPropertyService(HouseRepository houses, TenantAssignmentRepository assignments,
                                RentRecordRepository rentRecords, UserAccountRepository users,
                                NotificationService notifications, TenantCredentialService tenantCredentials) {
        this.houses = houses;
        this.assignments = assignments;
        this.rentRecords = rentRecords;
        this.users = users;
        this.notifications = notifications;
        this.tenantCredentials = tenantCredentials;
    }

    @Transactional
    public OwnerPropertyDtos.Property property() {
        List<OwnerPropertyDtos.HouseView> houseViews = houses.findAll().stream()
                .sorted(Comparator.comparingInt(house -> houseOrder(house.getHouseCode())))
                .map(this::houseView)
                .toList();
        List<UserAccount> pendingUsers = users.findAllByRoleAndAccountStatus(UserRole.TENANT, AccountStatus.INVITED);
        List<UserAccount> owners = users.findAllByRoleAndAccountStatus(UserRole.OWNER, AccountStatus.ACTIVE);
        pendingUsers.forEach(tenant -> owners.forEach(owner ->
                notifications.notifyTenantApproval(owner.getId(), tenant.getId(), tenant.getFullName())));
        List<OwnerPropertyDtos.PendingTenant> pending = pendingUsers.stream()
                .map(user -> new OwnerPropertyDtos.PendingTenant(user.getId(), user.getFullName(), user.getEmail(), user.getPhone()))
                .toList();
        return new OwnerPropertyDtos.Property(houseViews, pending);
    }

    @Transactional
    public OwnerPropertyDtos.Property approveTenant(String tenantId, OwnerPropertyDtos.ApprovalRequest request) {
        UserAccount tenant = users.findById(tenantId)
                .filter(user -> user.getRole() == UserRole.TENANT)
                .filter(user -> user.getAccountStatus() == AccountStatus.INVITED)
                .orElseThrow(() -> ApiException.notFound("Pending tenant profile not found."));
        House house = houses.findById(request.houseCode())
                .orElseThrow(() -> ApiException.notFound("House not found."));
        if (assignments.findFirstByHouseCodeAndStatusOrderByMoveInDateDesc(house.getHouseCode(), AssignmentStatus.ACTIVE).isPresent()) {
            throw ApiException.conflict("This house already has an active tenant.");
        }
        if (assignments.findFirstByTenantUserIdAndStatusOrderByMoveInDateDesc(tenantId, AssignmentStatus.ACTIVE).isPresent()) {
            throw ApiException.conflict("This tenant already has an active house assignment.");
        }

        long depositPaise;
        long rentPaise;
        try {
            depositPaise = request.securityDepositAmount().movePointRight(2).longValueExact();
            rentPaise = request.monthlyRent().movePointRight(2).longValueExact();
        } catch (ArithmeticException exception) {
            throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "INVALID_DEPOSIT_AMOUNT",
                    "Security deposit must be a valid INR amount with at most two decimal places.");
        }
        assignments.save(new TenantAssignment(house.getHouseCode(), tenantId, LocalDate.now().toString(), depositPaise, rentPaise));
        tenant.activate();
        tenantCredentials.issueAfterApproval(tenant, house.getHouseCode());
        return property();
    }

    private OwnerPropertyDtos.HouseView houseView(House house) {
        TenantAssignment assignment = assignments.findFirstByHouseCodeAndStatusOrderByMoveInDateDesc(
                house.getHouseCode(), AssignmentStatus.ACTIVE).orElse(null);
        if (assignment == null) {
            return new OwnerPropertyDtos.HouseView(house.getHouseCode(), house.getFloorLabel(), house.getPositionLabel(),
                    null, null, null, null, null, null, BigDecimal.ZERO, BigDecimal.ZERO,
                    BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, null, null);
        }
        UserAccount tenant = users.findById(assignment.getTenantUserId()).orElse(null);
        RentRecord rent = rentRecords.findAllByAssignmentIdOrderByBillingPeriodDesc(assignment.getId()).stream().findFirst().orElse(null);
        BigDecimal rentAmount = rent == null ? fromPaise(assignment.getMonthlyRentPaise()) : fromPaise(rent.getRentAmountPaise());
        BigDecimal maintenance = rent == null ? BigDecimal.ZERO : fromPaise(rent.getMaintenanceAmountPaise());
        BigDecimal due = rent == null ? BigDecimal.ZERO : fromPaise(rent.getAmountDuePaise());
        BigDecimal paid = rent == null ? BigDecimal.ZERO : fromPaise(rent.getAmountPaidPaise());
        BigDecimal balance = rent == null ? BigDecimal.ZERO : fromPaise(rent.balancePaise());
        return new OwnerPropertyDtos.HouseView(house.getHouseCode(), house.getFloorLabel(), house.getPositionLabel(),
                tenant == null ? null : tenant.getId(), tenant == null ? null : tenant.getFullName(),
                tenant == null ? null : tenant.getEmail(), tenant == null ? null : tenant.getPhone(),
                assignment.getMoveInDate(), rent == null ? null : rent.getBillingPeriod(), rentAmount, maintenance,
                due, paid, balance, rent == null ? null : rent.getDueDate(), fromPaise(assignment.getSecurityDepositPaise()));
    }

    private static BigDecimal fromPaise(long amount) { return BigDecimal.valueOf(amount, 2); }
    private static int houseOrder(String code) { return switch (code) { case "GF1" -> 0; case "GF2" -> 1; case "FF1" -> 2; case "FF2" -> 3; case "SF2" -> 4; default -> 5; }; }
}
