package com.teyatowers.notification;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserDeviceRepository extends JpaRepository<UserDevice, String> {
    Optional<UserDevice> findByExpoPushToken(String token);
    Optional<UserDevice> findByIdAndUserId(String id, String userId);
    List<UserDevice> findAllByUserIdAndActiveTrue(String userId);
}
