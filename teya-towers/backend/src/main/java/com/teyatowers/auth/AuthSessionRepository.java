package com.teyatowers.auth;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuthSessionRepository extends JpaRepository<AuthSession, String> {
    Optional<AuthSession> findByRefreshTokenHash(String refreshTokenHash);
    Optional<AuthSession> findByIdAndRevokedAtIsNull(String id);
}
