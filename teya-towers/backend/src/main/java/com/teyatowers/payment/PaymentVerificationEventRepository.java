package com.teyatowers.payment;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentVerificationEventRepository extends JpaRepository<PaymentVerificationEvent, String> {
    List<PaymentVerificationEvent> findAllByPaymentSubmissionIdOrderByOccurredAtAsc(String paymentSubmissionId);
}
