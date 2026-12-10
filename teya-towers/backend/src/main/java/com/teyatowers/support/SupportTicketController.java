package com.teyatowers.support;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class SupportTicketController {
    private final JdbcTemplate jdbc;
    public SupportTicketController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public record TicketRequest(@NotBlank @Size(max=180) String subject, @NotBlank @Size(max=4000) String description) {}
    public record Ticket(String id, String requesterName, String requesterEmail, String subject, String description, String status, String createdAt) {}

    @PostMapping({"/owner/support-tickets", "/tenant/support-tickets"})
    @PreAuthorize("hasAnyRole('OWNER','TENANT')")
    public Ticket create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody TicketRequest request) {
        String id = UUID.randomUUID().toString();
        String now = Instant.now().toString();
        jdbc.update("INSERT INTO support_tickets(id,requester_user_id,subject,description,status,created_at) VALUES (?,?,?,?,?,?)", id, jwt.getSubject(), request.subject().trim(), request.description().trim(), "OPEN", now);
        return jdbc.queryForObject("SELECT t.id,u.full_name,u.email,t.subject,t.description,t.status,t.created_at FROM support_tickets t JOIN users u ON u.id=t.requester_user_id WHERE t.id=?", this::map, id);
    }

    @GetMapping("/admin/support-tickets")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Ticket> list() {
        return jdbc.query("SELECT t.id,u.full_name,u.email,t.subject,t.description,t.status,t.created_at FROM support_tickets t JOIN users u ON u.id=t.requester_user_id ORDER BY t.created_at DESC", this::map);
    }

    private Ticket map(java.sql.ResultSet rs, int row) throws java.sql.SQLException {
        return new Ticket(rs.getString(1), rs.getString(2), rs.getString(3), rs.getString(4), rs.getString(5), rs.getString(6), rs.getString(7));
    }
}
