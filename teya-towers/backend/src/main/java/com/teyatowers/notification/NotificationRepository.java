package com.teyatowers.notification;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<NotificationRecord, String> {
    List<NotificationRecord> findAllByRecipientUserIdOrderByCreatedAtDesc(String recipientUserId);
    Optional<NotificationRecord> findByIdAndRecipientUserId(String id, String recipientUserId);
    long countByRecipientUserIdAndReadAtIsNull(String recipientUserId);
    List<NotificationRecord> findAllByRecipientUserIdAndReadAtIsNull(String recipientUserId);
}
