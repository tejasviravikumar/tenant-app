package com.teyatowers.auth;

import com.teyatowers.user.UserAccount;
import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}
    public record LoginRequest(@JsonAlias("email") @NotBlank String username, @NotBlank String password) {}
    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record UserSummary(String id, String role, String fullName, String username, String email, String phone, String accountStatus, boolean passwordChangeRequired) {
        public static UserSummary from(UserAccount user) {
            return new UserSummary(user.getId(), user.getRole().name(), user.getFullName(), user.getUsername(), user.getEmail(), user.getPhone(), user.getAccountStatus().name(), user.isPasswordChangeRequired());
        }
    }
    public record ProfileUpdateRequest(@Size(min=1,max=200) String fullName, @Email @Size(max=320) String email, @Size(max=32) String phone) {}
    public record PasswordChangeRequest(@NotBlank String currentPassword, @NotBlank String newPassword) {}
    public record TokenResponse(String accessToken, String refreshToken, String tokenType, long expiresIn, UserSummary user) {}
}
