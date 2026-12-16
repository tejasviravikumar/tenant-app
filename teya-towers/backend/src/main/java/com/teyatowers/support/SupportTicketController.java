package com.teyatowers.support;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import com.teyatowers.notification.NotificationService;
import com.teyatowers.user.AccountStatus;
import com.teyatowers.user.UserAccountRepository;
import com.teyatowers.user.UserRole;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class SupportTicketController {
    private final JdbcTemplate jdbc;
    private final NotificationService notifications;
    private final UserAccountRepository users;
    public SupportTicketController(JdbcTemplate jdbc, NotificationService notifications, UserAccountRepository users) {
        this.jdbc = jdbc;
        this.notifications = notifications;
        this.users = users;
    }

    public record TicketRequest(@NotBlank @Size(max=180) String subject, @NotBlank @Size(max=4000) String description,
                                @Size(max=40) String category) {}
    public record Ticket(String id, String requesterName, String requesterEmail, String subject, String description,
                         String status, String createdAt, String category) {}
    public record TicketStatusRequest(@NotBlank @Pattern(regexp="OPEN|IN_PROGRESS|RESOLVED") String status) {}

    @PostMapping({"/owner/support-tickets", "/tenant/support-tickets"})
    @PreAuthorize("hasAnyRole('OWNER','TENANT')")
    public Ticket create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody TicketRequest request) {
        String id = UUID.randomUUID().toString();
        String now = Instant.now().toString();
        String category = request.category() == null || request.category().isBlank() ? "GENERAL" : request.category().trim().toUpperCase(java.util.Locale.ROOT);
        jdbc.update("INSERT INTO support_tickets(id,requester_user_id,subject,description,status,created_at,category) VALUES (?,?,?,?,?,?,?)", id, jwt.getSubject(), request.subject().trim(), request.description().trim(), "OPEN", now, category);
        Ticket ticket = jdbc.queryForObject("SELECT t.id,u.full_name,u.email,t.subject,t.description,t.status,t.created_at,t.category FROM support_tickets t JOIN users u ON u.id=t.requester_user_id WHERE t.id=?", this::map, id);
        if ("MAINTENANCE".equals(category)) {
            users.findAllByRoleAndAccountStatus(UserRole.OWNER, AccountStatus.ACTIVE).forEach(owner ->
                    notifications.create(owner.getId(), "MAINTENANCE_REQUEST", "New maintenance request",
                            ticket.requesterName() + " submitted: " + ticket.subject(), "SUPPORT_TICKET", id));
        }
        return ticket;
    }

    @GetMapping("/tenant/maintenance-requests")
    @PreAuthorize("hasRole('TENANT')")
    public List<Ticket> tenantMaintenanceRequests(@AuthenticationPrincipal Jwt jwt) {
        return jdbc.query("SELECT t.id,u.full_name,u.email,t.subject,t.description,t.status,t.created_at,t.category FROM support_tickets t JOIN users u ON u.id=t.requester_user_id WHERE t.requester_user_id=? AND t.category='MAINTENANCE' ORDER BY t.created_at DESC", this::map, jwt.getSubject());
    }

    @GetMapping("/owner/maintenance-requests")
    @PreAuthorize("hasRole('OWNER')")
    public List<Ticket> ownerMaintenanceRequests() {
        return jdbc.query("SELECT t.id,u.full_name,u.email,t.subject,t.description,t.status,t.created_at,t.category FROM support_tickets t JOIN users u ON u.id=t.requester_user_id WHERE t.category='MAINTENANCE' ORDER BY t.created_at DESC", this::map);
    }

    @PatchMapping("/owner/maintenance-requests/{ticketId}")
    @PreAuthorize("hasRole('OWNER')")
    public Ticket updateMaintenanceRequest(@PathVariable String ticketId, @Valid @RequestBody TicketStatusRequest request) {
        int changed = jdbc.update("UPDATE support_tickets SET status=? WHERE id=? AND category='MAINTENANCE'", request.status(), ticketId);
        if (changed != 1) throw com.teyatowers.common.ApiException.notFound("Maintenance request not found.");
        Ticket ticket = jdbc.queryForObject("SELECT t.id,u.full_name,u.email,t.subject,t.description,t.status,t.created_at,t.category FROM support_tickets t JOIN users u ON u.id=t.requester_user_id WHERE t.id=?", this::map, ticketId);
        notifications.create(
                jdbc.queryForObject("SELECT requester_user_id FROM support_tickets WHERE id=?", String.class, ticketId),
                "MAINTENANCE_UPDATED", "Maintenance request updated",
                "Your request '" + ticket.subject() + "' is now " + ticket.status().replace('_', ' ').toLowerCase(java.util.Locale.ROOT) + ".",
                "SUPPORT_TICKET", ticketId);
        return ticket;
    }

    @GetMapping("/admin/support-tickets")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Ticket> list() {
        return jdbc.query("SELECT t.id,u.full_name,u.email,t.subject,t.description,t.status,t.created_at,t.category FROM support_tickets t JOIN users u ON u.id=t.requester_user_id ORDER BY t.created_at DESC", this::map);
    }

    private Ticket map(java.sql.ResultSet rs, int row) throws java.sql.SQLException {
        return new Ticket(rs.getString(1), rs.getString(2), rs.getString(3), rs.getString(4), rs.getString(5), rs.getString(6), rs.getString(7), rs.getString(8));
    }
}
