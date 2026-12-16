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
    private final String ownerEmail, ownerUsername, ownerName, ownerPassword;
    private final String adminEmail, adminUsername, adminName, adminPassword;

    public BootstrapAccounts(UserAccountRepository users, PasswordEncoder passwords,
            @Value("${app.bootstrap.owner-email}") String ownerEmail,
            @Value("${app.bootstrap.owner-username:}") String ownerUsername,
            @Value("${app.bootstrap.owner-name}") String ownerName,
            @Value("${app.bootstrap.owner-password}") String ownerPassword,
            @Value("${app.bootstrap.admin-email}") String adminEmail,
            @Value("${app.bootstrap.admin-username:}") String adminUsername,
            @Value("${app.bootstrap.admin-name}") String adminName,
            @Value("${app.bootstrap.admin-password}") String adminPassword) {
        this.users = users;
        this.passwords = passwords;
        this.ownerEmail = ownerEmail;
        this.ownerUsername = ownerUsername;
        this.ownerName = ownerName;
        this.ownerPassword = ownerPassword;
        this.adminEmail = adminEmail;
        this.adminUsername = adminUsername;
        this.adminName = adminName;
        this.adminPassword = adminPassword;
    }

    @Override @Transactional
    public void run(ApplicationArguments args) {
        provision(UserRole.OWNER, ownerEmail, ownerUsername, ownerName, ownerPassword);
        provision(UserRole.ADMIN, adminEmail, adminUsername, adminName, adminPassword);
    }

    private void provision(UserRole role, String email, String configuredUsername, String name, String password) {
        String username = notBlank(configuredUsername) ? configuredUsername.trim() : email.contains("@") ? email.substring(0, email.indexOf('@')).trim() : "";
        boolean anyConfigured = notBlank(email) || notBlank(name) || notBlank(password);
        if (!anyConfigured && !notBlank(configuredUsername)) return;
        if (!notBlank(email) || !notBlank(username) || !notBlank(name) || !notBlank(password) || password.length() < 6) {
            throw new IllegalStateException("Each configured bootstrap account requires a username, contact email, name, and a password of at least 6 characters.");
        }
        var existing = users.findByEmailIgnoreCase(email.trim());
        if (existing.isPresent()) {
            if (existing.get().getRole() != role) throw new IllegalStateException("Bootstrap email is already used by another role.");
            return;
        }
        if (users.existsByUsernameIgnoreCase(username)) throw new IllegalStateException("Bootstrap username is already in use.");
        UserAccount user = new UserAccount(role, username, email, name, passwords.encode(password), AccountStatus.ACTIVE);
        users.save(user);
    }

    private static boolean notBlank(String value) { return value != null && !value.isBlank(); }
}
