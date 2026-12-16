package com.teyatowers.house;

import com.teyatowers.common.ApiException;
import com.teyatowers.notification.NotificationService;
import com.teyatowers.payment.PaymentStatus;
import com.teyatowers.payment.PaymentSubmissionRepository;
import com.teyatowers.rent.RentRecord;
import com.teyatowers.rent.RentRecordRepository;
import com.teyatowers.rent.RentStatus;
import com.teyatowers.user.AccountStatus;
import com.teyatowers.user.UserAccount;
import com.teyatowers.user.UserAccountRepository;
import com.teyatowers.user.UserRole;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OwnerPropertyService {
    private final HouseRepository houses;
    private final TenantAssignmentRepository assignments;
    private final RentRecordRepository rentRecords;
    private final PaymentSubmissionRepository payments;
    private final UserAccountRepository users;
    private final NotificationService notifications;

    public OwnerPropertyService(HouseRepository houses, TenantAssignmentRepository assignments,
                                RentRecordRepository rentRecords, PaymentSubmissionRepository payments, UserAccountRepository users,
                                NotificationService notifications) {
        this.houses = houses;
        this.assignments = assignments;
        this.rentRecords = rentRecords;
        this.payments = payments;
        this.users = users;
        this.notifications = notifications;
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
                .map(user -> new OwnerPropertyDtos.PendingTenant(user.getId(), user.getUsername(), user.getFullName(), user.getEmail(), user.getPhone()))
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
        LocalDate moveInDate = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        TenantAssignment assignment = assignments.save(new TenantAssignment(house.getHouseCode(), tenantId, moveInDate.toString(), depositPaise, rentPaise));
        RentRecord rent = rentRecords.save(new RentRecord(assignment.getId(), YearMonth.from(request.dueDate()).toString(), rentPaise, 0, request.dueDate().toString()));
        tenant.activate();
        notifications.create(tenantId, "RENT_ASSIGNED", "Rent details are ready",
                "Your monthly rent is ₹" + request.monthlyRent().toPlainString() + " and is due on " + request.dueDate() + ".",
                "RENT_RECORD", rent.getId());
        return property();
    }

    @Transactional
    public OwnerPropertyDtos.Property updateRent(String houseCode, OwnerPropertyDtos.RentUpdateRequest request) {
        TenantAssignment assignment = assignments.findFirstByHouseCodeAndStatusOrderByMoveInDateDesc(houseCode, AssignmentStatus.ACTIVE)
                .orElseThrow(() -> ApiException.notFound("No active tenant assignment was found for this house."));
        long rentPaise;
        try {
            rentPaise = request.monthlyRent().setScale(2, RoundingMode.UNNECESSARY).movePointRight(2).longValueExact();
        } catch (ArithmeticException exception) {
            throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "INVALID_RENT_AMOUNT",
                    "Monthly rent must be a valid INR amount with at most two decimal places.");
        }

        List<RentRecord> records = rentRecords.findAllByAssignmentIdOrderByBillingPeriodDesc(assignment.getId());
        RentRecord pending = records.stream().filter(record -> record.getStatus() == RentStatus.PENDING && record.balancePaise() > 0).findFirst().orElse(null);
        String now = Instant.now().toString();
        if (pending != null) {
            if (payments.existsByRentRecordIdAndStatus(pending.getId(), PaymentStatus.PENDING)) {
                throw ApiException.conflict("Review the submitted payment proof before changing this rent record.");
            }
            pending.updateRent(rentPaise, request.dueDate().toString(), now);
            rentRecords.save(pending);
        } else {
            YearMonth period = YearMonth.from(request.dueDate());
            if (!records.isEmpty()) {
                YearMonth latestPeriod = YearMonth.parse(records.get(0).getBillingPeriod());
                if (!period.isAfter(latestPeriod)) period = latestPeriod.plusMonths(1);
            }
            pending = rentRecords.save(new RentRecord(assignment.getId(), period.toString(), rentPaise, 0, request.dueDate().toString()));
        }
        assignment.updateMonthlyRent(rentPaise);
        UserAccount tenant = users.findById(assignment.getTenantUserId()).orElseThrow(() -> ApiException.notFound("Tenant account not found."));
        notifications.create(tenant.getId(), "RENT_UPDATED", "Rent details updated",
                "Your monthly rent is now ₹" + request.monthlyRent().toPlainString() + " and is due on " + request.dueDate() + ".",
                "RENT_RECORD", pending.getId());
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
