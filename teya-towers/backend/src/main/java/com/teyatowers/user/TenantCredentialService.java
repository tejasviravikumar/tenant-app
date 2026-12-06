package com.teyatowers.user;

import java.security.SecureRandom;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class TenantCredentialService {
    private final PasswordEncoder encoder;
    private final TenantCredentialEmailService email;
    private final SecureRandom random = new SecureRandom();

    public TenantCredentialService(PasswordEncoder encoder, TenantCredentialEmailService email) {
        this.encoder = encoder;
        this.email = email;
    }

    public void issueAfterApproval(UserAccount tenant, String houseCode) {
        String password = temporaryPassword();
        tenant.setTemporaryPasswordHash(encoder.encode(password));
        email.sendApprovedTenantCredentials(tenant.getEmail(), tenant.getFullName(), password, houseCode);
    }

    private String temporaryPassword() {
        String alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
        StringBuilder password = new StringBuilder(8);
        for (int i = 0; i < 8; i++) password.append(alphabet.charAt(random.nextInt(alphabet.length())));
        return password.toString();
    }
}
