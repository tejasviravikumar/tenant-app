package com.teyatowers.user;

import com.teyatowers.auth.AuthSessionRepository;
import com.teyatowers.house.AssignmentStatus;
import com.teyatowers.house.TenantAssignmentRepository;
import com.teyatowers.common.ApiException;
import com.teyatowers.notification.NotificationService;
import java.security.SecureRandom;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TenantAccountService {
    private final UserAccountRepository users; private final AuthSessionRepository sessions; private final TenantAssignmentRepository assignments; private final PasswordEncoder encoder; private final NotificationService notifications;
    private final SecureRandom random = new SecureRandom();
    public TenantAccountService(UserAccountRepository users, AuthSessionRepository sessions, TenantAssignmentRepository assignments, PasswordEncoder encoder, NotificationService notifications) { this.users=users; this.sessions=sessions; this.assignments=assignments; this.encoder=encoder; this.notifications=notifications; }
    @Transactional(readOnly=true) public List<TenantAccountDtos.TenantAccount> list() {
        return users.findAllByRole(UserRole.TENANT).stream().map(user -> {
            String houseCode = assignments.findFirstByTenantUserIdAndStatusOrderByMoveInDateDesc(user.getId(), AssignmentStatus.ACTIVE)
                    .map(com.teyatowers.house.TenantAssignment::getHouseCode).orElse(null);
            boolean hasHistory = !assignments.findAllByTenantUserIdOrderByMoveInDateDesc(user.getId()).isEmpty();
            return TenantAccountDtos.TenantAccount.from(user, houseCode, hasHistory);
        }).toList();
    }
    @Transactional public TenantAccountDtos.InitialAccountCredentials createAccount(TenantAccountDtos.CreateAccountRequest request) {
        String username = request.username().trim();
        if (users.existsByUsernameIgnoreCase(username)) throw ApiException.conflict("Username is already in use.");
        String email = request.email().trim().toLowerCase();
        if (users.findByEmailIgnoreCase(email).isPresent()) throw ApiException.conflict("Email is already in use.");
        String phone = request.phone().trim();
        if (users.existsByPhone(phone)) throw ApiException.conflict("Phone number is already in use.");
        String password = temporaryPassword();
        AccountStatus initialStatus = request.role() == UserRole.TENANT ? AccountStatus.INVITED : AccountStatus.ACTIVE;
        UserAccount user = new UserAccount(request.role(), username, email, request.fullName(), encoder.encode(password), initialStatus);
        user.setPhone(phone);
        user.requirePasswordChange();
        users.save(user);
        if (request.role() == UserRole.TENANT) {
            users.findAllByRoleAndAccountStatus(UserRole.OWNER, AccountStatus.ACTIVE).forEach(owner ->
                    notifications.notifyTenantApproval(owner.getId(), user.getId(), user.getFullName()));
        }
        return new TenantAccountDtos.InitialAccountCredentials(TenantAccountDtos.CreatedAccount.from(user), password);
    }
    @Transactional public TenantAccountDtos.TenantAccount update(String id, TenantAccountDtos.UpdateTenantRequest r) {
        UserAccount u=tenant(id); String email=r.email().trim().toLowerCase(); users.findByEmailIgnoreCase(email).filter(other->!other.getId().equals(id)).ifPresent(other->{throw ApiException.conflict("Email is already in use.");}); u.setEmail(email); return account(u);
    }
    @Transactional public TenantAccountDtos.InitialCredentials reset(String id) { UserAccount u=tenant(id); if (u.getAccountStatus() == AccountStatus.DISABLED) throw ApiException.conflict("Disabled tenants cannot sign in."); String password=temporaryPassword(); u.setTemporaryPasswordHash(encoder.encode(password)); sessions.revokeAllActiveByUserId(id, java.time.Instant.now().toString()); return new TenantAccountDtos.InitialCredentials(account(u),password); }
    @Transactional public void delete(String id) { UserAccount u=tenant(id); assignments.findFirstByTenantUserIdAndStatusOrderByMoveInDateDesc(id, AssignmentStatus.ACTIVE).ifPresent(a->a.end(java.time.LocalDate.now().toString())); u.softDelete(); sessions.revokeAllActiveByUserId(id, java.time.Instant.now().toString()); }
    private UserAccount tenant(String id) { return users.findById(id).filter(u->u.getRole()==UserRole.TENANT).orElseThrow(()->ApiException.notFound("Tenant not found.")); }
    private TenantAccountDtos.TenantAccount account(UserAccount user) {
        String houseCode = assignments.findFirstByTenantUserIdAndStatusOrderByMoveInDateDesc(user.getId(), AssignmentStatus.ACTIVE)
                .map(com.teyatowers.house.TenantAssignment::getHouseCode).orElse(null);
        return TenantAccountDtos.TenantAccount.from(user, houseCode, !assignments.findAllByTenantUserIdOrderByMoveInDateDesc(user.getId()).isEmpty());
    }
    private String temporaryPassword() {
        String alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
        StringBuilder password = new StringBuilder(8);
        for (int i = 0; i < 8; i++) password.append(alphabet.charAt(random.nextInt(alphabet.length())));
        return password.toString();
    }
}
