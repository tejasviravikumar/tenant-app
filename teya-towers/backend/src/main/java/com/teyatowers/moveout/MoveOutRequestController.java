package com.teyatowers.moveout;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/tenant/move-out-requests")
@PreAuthorize("hasRole('TENANT')")
public class MoveOutRequestController {
    private final MoveOutRequestService service;

    public MoveOutRequestController(MoveOutRequestService service) { this.service = service; }

    @PostMapping
    public MoveOutRequestDtos.RequestView submit(@AuthenticationPrincipal Jwt jwt,
                                                  @Valid @RequestBody MoveOutRequestDtos.CreateRequest request) {
        return service.submit(jwt.getSubject(), request);
    }

    @GetMapping
    public List<MoveOutRequestDtos.RequestView> history(@AuthenticationPrincipal Jwt jwt) {
        return service.history(jwt.getSubject());
    }
}
