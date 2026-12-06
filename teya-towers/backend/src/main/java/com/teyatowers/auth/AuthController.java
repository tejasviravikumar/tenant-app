package com.teyatowers.auth;

import com.teyatowers.user.UserAccount;
import com.teyatowers.user.UserAccountRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import static com.teyatowers.auth.AuthDtos.TokenResponse;
import static com.teyatowers.auth.AuthDtos.UserSummary;

@RestController
@RequestMapping("/api/v1")
public class AuthController {
    private final AuthService authService;
    private final UserAccountRepository users;
    private final PasswordResetService passwordResets;

    public AuthController(AuthService authService, UserAccountRepository users, PasswordResetService passwordResets) {
        this.authService = authService;
        this.users = users;
        this.passwordResets = passwordResets;
    }

    @PostMapping("/auth/login")
    public TokenResponse login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/auth/refresh")
    public TokenResponse refresh(@Valid @RequestBody AuthDtos.RefreshRequest request) {
        return authService.refresh(request.refreshToken());
    }

    @PostMapping("/auth/password-reset-requests") @ResponseStatus(HttpStatus.ACCEPTED)
    public void requestPasswordReset(@Valid @RequestBody AuthDtos.PasswordResetRequest request) { passwordResets.request(request.email()); }

    @PostMapping("/auth/password-reset") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@Valid @RequestBody AuthDtos.OtpPasswordResetRequest request) { passwordResets.reset(request); }

    @PostMapping("/auth/change-password") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody AuthDtos.PasswordChangeRequest request) { authService.changePassword(jwt.getSubject(),request); }

    @PostMapping("/auth/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@AuthenticationPrincipal Jwt jwt) {
        authService.logout(jwt.getClaimAsString("sid"), jwt.getSubject());
    }

    @GetMapping("/users/me")
    public UserSummary me(@AuthenticationPrincipal Jwt jwt) {
        UserAccount user = users.findById(jwt.getSubject())
                .orElseThrow(() -> com.teyatowers.common.ApiException.notFound("User not found."));
        return UserSummary.from(user);
    }

    @PatchMapping("/users/me")
    public UserSummary updateMe(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody AuthDtos.ProfileUpdateRequest request) {
        return authService.updateProfile(jwt.getSubject(), request);
    }
}
