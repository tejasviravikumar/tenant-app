package com.teyatowers.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class TenantAccountDtos {
    private TenantAccountDtos() {}
    public record CreateAccountRequest(@NotBlank @Size(max=80) String username, @NotBlank @Size(max=200) String fullName, @NotBlank @Email @Size(max=320) String email, @NotBlank @Size(max=32) String phone, @NotNull UserRole role) {}
    public record UpdateTenantRequest(@NotBlank @Email String email) {}
    public record TenantAccount(String id, String username, String fullName, String email, String phone, String status, String deletedAt, boolean passwordChangeRequired, String houseCode, boolean hasAssignmentHistory) {
        static TenantAccount from(UserAccount u, String houseCode, boolean hasAssignmentHistory) { return new TenantAccount(u.getId(),u.getUsername(),u.getFullName(),u.getEmail(),u.getPhone(),u.getAccountStatus().name(),u.getDeletedAt(),u.isPasswordChangeRequired(),houseCode,hasAssignmentHistory); }
    }
    public record InitialCredentials(TenantAccount tenant, String temporaryPassword) {}
    public record CreatedAccount(String id, String role, String username, String fullName, String email, String phone, String accountStatus, boolean passwordChangeRequired) {
        static CreatedAccount from(UserAccount user) { return new CreatedAccount(user.getId(), user.getRole().name(), user.getUsername(), user.getFullName(), user.getEmail(), user.getPhone(), user.getAccountStatus().name(), user.isPasswordChangeRequired()); }
    }
    public record InitialAccountCredentials(CreatedAccount user, String temporaryPassword) {}
}
