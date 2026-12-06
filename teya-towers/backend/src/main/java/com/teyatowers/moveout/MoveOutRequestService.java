package com.teyatowers.moveout;

import com.teyatowers.common.ApiException;
import com.teyatowers.house.AssignmentStatus;
import com.teyatowers.house.HouseRepository;
import com.teyatowers.house.TenantAssignment;
import com.teyatowers.house.TenantAssignmentRepository;
import com.teyatowers.notification.NotificationService;
import com.teyatowers.user.AccountStatus;
import com.teyatowers.user.UserAccount;
import com.teyatowers.user.UserAccountRepository;
import com.teyatowers.user.UserRole;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MoveOutRequestService {
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Kolkata");
    private final TenantAssignmentRepository assignments;
    private final HouseRepository houses;
    private final MoveOutRequestRepository requests;
    private final UserAccountRepository users;
    private final NotificationService notifications;

    public MoveOutRequestService(TenantAssignmentRepository assignments, HouseRepository houses,
                                 MoveOutRequestRepository requests, UserAccountRepository users,
                                 NotificationService notifications) {
        this.assignments = assignments;
        this.houses = houses;
        this.requests = requests;
        this.users = users;
        this.notifications = notifications;
    }

    @Transactional
    public MoveOutRequestDtos.RequestView submit(String tenantId, MoveOutRequestDtos.CreateRequest input) {
        TenantAssignment assignment = assignments.findFirstByTenantUserIdAndStatus(tenantId, AssignmentStatus.ACTIVE)
                .orElseThrow(() -> ApiException.conflict("An active house assignment is required to request a move-out."));
        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        if (input.requestedDate().isBefore(today.plusDays(30))) {
            throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "INVALID_MOVE_OUT_DATE",
                    "Choose a move-out date at least 30 days from today.");
        }

        List<UserAccount> owners = users.findAllByRoleAndAccountStatus(UserRole.OWNER, AccountStatus.ACTIVE);
        if (owners.isEmpty()) throw ApiException.unavailable("The owner account is not configured yet.");

        String reason = input.reason() == null || input.reason().isBlank() ? null : input.reason().trim();
        MoveOutRequest request = requests.save(new MoveOutRequest(assignment.getId(), tenantId,
                input.requestedDate().toString(), reason));
        String houseCode = houses.findById(assignment.getHouseCode()).map(house -> house.getHouseCode()).orElse(assignment.getHouseCode());
        String tenantName = users.findById(tenantId).map(UserAccount::getFullName).orElse("A tenant");
        String body = tenantName + " in " + houseCode + " requested to move out on " + input.requestedDate() + "."
                + (reason == null ? "" : " Note: " + reason);
        owners.forEach(owner -> notifications.create(owner.getId(), "MOVE_OUT_REQUEST", "Move-out request received",
                body, "MOVE_OUT_REQUEST", request.getId()));
        return MoveOutRequestDtos.RequestView.from(request);
    }

    @Transactional(readOnly = true)
    public List<MoveOutRequestDtos.RequestView> history(String tenantId) {
        return requests.findAllByTenantUserIdOrderByCreatedAtDesc(tenantId).stream()
                .map(MoveOutRequestDtos.RequestView::from).toList();
    }
}
