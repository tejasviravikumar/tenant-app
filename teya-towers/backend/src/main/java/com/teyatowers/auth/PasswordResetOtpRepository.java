package com.teyatowers.auth;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetOtpRepository extends JpaRepository<PasswordResetOtp,String> {
    List<PasswordResetOtp> findAllByUserIdAndConsumedAtIsNullOrderByCreatedAtDesc(String userId);
}
