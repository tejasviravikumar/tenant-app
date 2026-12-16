package com.teyatowers.auth;

import com.teyatowers.common.ApiException;
import com.teyatowers.user.AccountStatus;
import com.teyatowers.user.UserAccount;
import com.teyatowers.user.UserAccountRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.teyatowers.auth.AuthDtos.TokenResponse;
import static com.teyatowers.auth.AuthDtos.UserSummary;

@Service
public class AuthService {
    private final UserAccountRepository users;
    private final AuthSessionRepository sessions;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final String issuer;
    private final long accessMinutes;
    private final long refreshDays;
    private final String dummyPasswordHash;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(UserAccountRepository users, AuthSessionRepository sessions, PasswordEncoder passwordEncoder,
                       JwtEncoder jwtEncoder, @Value("${app.jwt.issuer}") String issuer,
                       @Value("${app.jwt.access-token-minutes}") long accessMinutes,
                       @Value("${app.jwt.refresh-token-days}") long refreshDays) {
        this.users = users;
        this.sessions = sessions;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.issuer = issuer;
        this.accessMinutes = accessMinutes;
        this.refreshDays = refreshDays;
        this.dummyPasswordHash = passwordEncoder.encode(UUID.randomUUID().toString());
    }

    @Transactional
    public TokenResponse login(AuthDtos.LoginRequest request) {
        String identifier = request.username().trim();
        UserAccount user = users.findByUsernameIgnoreCase(identifier)
                .or(() -> users.findByEmailIgnoreCase(identifier))
                .orElse(null);
        String hash = user == null || user.getPasswordHash() == null ? dummyPasswordHash : user.getPasswordHash();
        boolean passwordMatches = passwordEncoder.matches(request.password(), hash);
        if (user == null || !passwordMatches || user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw ApiException.unauthorized();
        }
        String refresh = newRefreshToken();
        AuthSession session = sessions.save(new AuthSession(user.getId(), hashToken(refresh), Instant.now().plus(refreshDays, ChronoUnit.DAYS)));
        user.setLastLoginAt(Instant.now().toString());
        return tokenResponse(user, session, refresh);
    }

    @Transactional
    public TokenResponse refresh(String refreshToken) {
        AuthSession session = sessions.findByRefreshTokenHash(hashToken(refreshToken))
                .filter(value -> value.getRevokedAt() == null)
                .filter(value -> Instant.parse(value.getExpiresAt()).isAfter(Instant.now()))
                .orElseThrow(ApiException::unauthorized);
        UserAccount user = users.findById(session.getUserId()).filter(value -> value.getAccountStatus() == AccountStatus.ACTIVE)
                .orElseThrow(ApiException::unauthorized);
        String replacement = newRefreshToken();
        session.rotate(hashToken(replacement), Instant.now().plus(refreshDays, ChronoUnit.DAYS));
        return tokenResponse(user, session, replacement);
    }

    @Transactional
    public void logout(String sessionId, String userId) {
        sessions.findByIdAndRevokedAtIsNull(sessionId)
                .filter(session -> session.getUserId().equals(userId))
                .ifPresent(AuthSession::revoke);
    }

    @Transactional
    public void changePassword(String userId, AuthDtos.PasswordChangeRequest request) {
        UserAccount user = users.findById(userId).filter(u -> u.getAccountStatus() == AccountStatus.ACTIVE).orElseThrow(ApiException::unauthorized);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) throw ApiException.unauthorized();
        if (request.newPassword().length() < 6) throw new ApiException(org.springframework.http.HttpStatus.UNPROCESSABLE_ENTITY,"WEAK_PASSWORD","Password must contain at least 6 characters.");
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        sessions.revokeAllActiveByUserId(userId, Instant.now().toString());
    }

    @Transactional
    public AuthDtos.UserSummary updateProfile(String userId, AuthDtos.ProfileUpdateRequest request) {
        UserAccount user = users.findById(userId).filter(u -> u.getAccountStatus() == AccountStatus.ACTIVE).orElseThrow(ApiException::unauthorized);
        if (request.email() != null) {
            String email = request.email().trim().toLowerCase();
            if (email.isBlank()) throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST,"VALIDATION_ERROR","Email cannot be blank.");
            users.findByEmailIgnoreCase(email).filter(other -> !other.getId().equals(userId)).ifPresent(other -> { throw ApiException.conflict("Email is already in use."); });
            user.setEmail(email);
        }
        if (request.fullName() != null) {
            if (request.fullName().isBlank()) throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST,"VALIDATION_ERROR","Full name cannot be blank.");
            user.setFullName(request.fullName());
        }
        if (request.phone() != null) user.setPhone(request.phone());
        return AuthDtos.UserSummary.from(user);
    }

    private TokenResponse tokenResponse(UserAccount user, AuthSession session, String refreshToken) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(accessMinutes, ChronoUnit.MINUTES);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .issuedAt(now)
                .expiresAt(expiresAt)
                .subject(user.getId())
                .id(UUID.randomUUID().toString())
                .claim("sid", session.getId())
                .claim("role", user.getRole().name())
                .claim("password_change_required", user.isPasswordChangeRequired())
                .build();
        String access = jwtEncoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return new TokenResponse(access, refreshToken, "Bearer", accessMinutes * 60, UserSummary.from(user));
    }

    private String newRefreshToken() {
        byte[] bytes = new byte[48];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception exception) {
            throw new IllegalStateException("SHA-256 is unavailable.", exception);
        }
    }
}
