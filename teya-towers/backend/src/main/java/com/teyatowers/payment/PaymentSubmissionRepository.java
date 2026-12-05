package com.teyatowers.payment;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PaymentSubmissionRepository extends JpaRepository<PaymentSubmission, String> {
    List<PaymentSubmission> findAllByTenantUserIdOrderBySubmittedAtDesc(String tenantUserId);
    List<PaymentSubmission> findAllByOrderBySubmittedAtDesc();
    List<PaymentSubmission> findAllByStatusOrderBySubmittedAtAsc(PaymentStatus status);
    List<PaymentSubmission> findAllByStatusOrderBySubmittedAtDesc(PaymentStatus status);
    List<PaymentSubmission> findAllByRentRecordIdOrderBySubmittedAtDesc(String rentRecordId);
    Optional<PaymentSubmission> findByIdAndTenantUserId(String id, String tenantUserId);
    boolean existsByRentRecordIdAndStatus(String rentRecordId, PaymentStatus status);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = "UPDATE payment_submissions SET status=:status, reviewed_by_user_id=:ownerId, reviewed_at=:now, owner_remarks=:remarks, rejection_reason=:reason, updated_at=:now WHERE id=:id AND status='PENDING'", nativeQuery = true)
    int reviewPending(@Param("id") String id, @Param("status") String status, @Param("ownerId") String ownerId,
                      @Param("now") String now, @Param("remarks") String remarks, @Param("reason") String reason);
}
