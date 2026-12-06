package com.teyatowers.payment;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public final class PaymentDtos {
    private PaymentDtos() {}
    public enum Decision { VERIFIED, REJECTED }
    public record QrCode(String imageUrl, String upiId, long expiresInSeconds) {}
    public record RentRecordView(String id, String houseCode, String billingPeriod, BigDecimal amountDue,
                                 BigDecimal amountPaid, BigDecimal balance, BigDecimal rentAmount,
                                 BigDecimal maintenanceCharge, String currency, String dueDate, String status) {}
    public record PaymentSubmissionView(String id, String rentRecordId, String tenantUserId, String tenantName,
                                        String houseCode, String billingPeriod, BigDecimal amount, String currency,
                                        String paidOn, String status, String submittedAt, String reviewedAt,
                                        String ownerRemarks, String rejectionReason, String proofUrl) {}
    public record TenantPaymentsResponse(QrCode qrCode, BigDecimal securityDepositAmount, List<RentRecordView> rentRecords,
                                         List<PaymentSubmissionView> submissions) {}
    public record VerificationRequest(@NotNull Decision decision, @Size(max = 2000) String remarks,
                                      @Size(max = 2000) String rejectionReason) {
        public String normalizedRejectionReason() {
            if (decision != Decision.REJECTED) return null;
            if (rejectionReason != null && !rejectionReason.isBlank()) return rejectionReason.trim();
            if (remarks != null && !remarks.isBlank()) return remarks.trim();
            return null;
        }
    }
    public record VerificationEventView(String action, String actorName, String remarks, String occurredAt) {}
    public record VerificationHistory(String paymentId, List<VerificationEventView> events) {}
    public record UploadedQr(String upiId, String imageUrl, long expiresInSeconds) {}
    public record SubmissionCreated(String id, String rentRecordId, BigDecimal amount, String currency,
                                   String status, String submittedAt, String expectedReviewTime) {}
}
