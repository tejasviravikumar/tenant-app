package com.teyatowers.auth;

import com.teyatowers.user.UserAccount;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {
    private AuthDtos() {}
    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record UserSummary(String id, String role, String fullName, String email, String accountStatus) {
        public static UserSummary from(UserAccount user) {
            return new UserSummary(user.getId(), user.getRole().name(), user.getFullName(), user.getEmail(), user.getAccountStatus().name());
        }
    }
    public record TokenResponse(String accessToken, String refreshToken, String tokenType, long expiresIn, UserSummary user) {}
}
