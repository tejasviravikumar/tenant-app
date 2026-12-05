package com.teyatowers.user;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class BootstrapAccounts implements ApplicationRunner {
    private final UserAccountRepository users;
    private final PasswordEncoder passwords;
    private final String ownerEmail, ownerName, ownerPassword;
    private final String adminEmail, adminName, adminPassword;

    public BootstrapAccounts(UserAccountRepository users, PasswordEncoder passwords,
            @Value("${app.bootstrap.owner-email}") String ownerEmail,
            @Value("${app.bootstrap.owner-name}") String ownerName,
            @Value("${app.bootstrap.owner-password}") String ownerPassword,
            @Value("${app.bootstrap.admin-email}") String adminEmail,
            @Value("${app.bootstrap.admin-name}") String adminName,
            @Value("${app.bootstrap.admin-password}") String adminPassword) {
        this.users = users;
        this.passwords = passwords;
        this.ownerEmail = ownerEmail;
        this.ownerName = ownerName;
        this.ownerPassword = ownerPassword;
        this.adminEmail = adminEmail;
        this.adminName = adminName;
        this.adminPassword = adminPassword;
    }

    @Override @Transactional
    public void run(ApplicationArguments args) {
        provision(UserRole.OWNER, ownerEmail, ownerName, ownerPassword);
        provision(UserRole.ADMIN, adminEmail, adminName, adminPassword);
    }

    private void provision(UserRole role, String email, String name, String password) {
        boolean anyConfigured = notBlank(email) || notBlank(name) || notBlank(password);
        if (!anyConfigured) return;
        if (!notBlank(email) || !notBlank(name) || !notBlank(password) || password.length() < 12) {
            throw new IllegalStateException("Each configured bootstrap account requires email, name, and a password of at least 12 characters.");
        }
        var existing = users.findByEmailIgnoreCase(email.trim());
        if (existing.isPresent()) {
            if (existing.get().getRole() != role) throw new IllegalStateException("Bootstrap email is already used by another role.");
            return;
        }
        UserAccount user = new UserAccount(role, email, name, passwords.encode(password), AccountStatus.ACTIVE);
        users.save(user);
    }

    private static boolean notBlank(String value) { return value != null && !value.isBlank(); }
}
