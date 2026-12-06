package com.teyatowers.payment;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.teyatowers.audit.AuditEvent;
import com.teyatowers.audit.AuditEventRepository;
import com.teyatowers.common.ApiException;
import com.teyatowers.house.AssignmentStatus;
import com.teyatowers.house.TenantAssignment;
import com.teyatowers.house.TenantAssignmentRepository;
import com.teyatowers.notification.NotificationService;
import com.teyatowers.payment.PaymentDtos.Decision;
import com.teyatowers.rent.RentRecord;
import com.teyatowers.rent.RentRecordRepository;
import com.teyatowers.rent.RentStatus;
import com.teyatowers.storage.ImageUploadValidator;
import com.teyatowers.storage.ImageUploadValidator.ImageFile;
import com.teyatowers.storage.SupabaseStorageService;
import com.teyatowers.user.AccountStatus;
import com.teyatowers.user.UserAccount;
import com.teyatowers.user.UserAccountRepository;
import com.teyatowers.user.UserRole;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PaymentService {
    private static final long QR_MAX_BYTES = 5L * 1024 * 1024;
    private static final long PROOF_MAX_BYTES = 10L * 1024 * 1024;
    private static final int QR_SIGNED_URL_SECONDS = 86400;
    private static final String CURRENCY = "INR";
    private final TenantAssignmentRepository assignments;
    private final RentRecordRepository rentRecords;
    private final PaymentSubmissionRepository payments;
    private final OwnerPaymentSettingsRepository paymentSettings;
    private final PaymentVerificationEventRepository verificationEvents;
    private final UserAccountRepository users;
    private final AuditEventRepository auditEvents;
    private final SupabaseStorageService storage;
    private final ImageUploadValidator imageValidator;
    private final NotificationService notifications;
    private final ObjectMapper objectMapper;

    public PaymentService(TenantAssignmentRepository assignments, RentRecordRepository rentRecords,
                          PaymentSubmissionRepository payments, OwnerPaymentSettingsRepository paymentSettings,
                          PaymentVerificationEventRepository verificationEvents, UserAccountRepository users,
                          AuditEventRepository auditEvents, SupabaseStorageService storage,
                          ImageUploadValidator imageValidator, NotificationService notifications, ObjectMapper objectMapper) {
        this.assignments = assignments;
        this.rentRecords = rentRecords;
        this.payments = payments;
        this.paymentSettings = paymentSettings;
        this.verificationEvents = verificationEvents;
        this.users = users;
        this.auditEvents = auditEvents;
        this.storage = storage;
        this.imageValidator = imageValidator;
        this.notifications = notifications;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public PaymentDtos.TenantPaymentsResponse tenantPayments(String tenantId) {
        PaymentDtos.QrCode qr = paymentSettings.findById(1)
                .filter(settings -> settings.getQrObjectKey() != null)
                .map(settings -> new PaymentDtos.QrCode(storage.createSignedReadUrl(settings.getQrObjectKey(), QR_SIGNED_URL_SECONDS), settings.getUpiId(), QR_SIGNED_URL_SECONDS))
                .orElse(null);
        TenantAssignment active = assignments.findFirstByTenantUserIdAndStatus(tenantId, AssignmentStatus.ACTIVE).orElse(null);
        List<PaymentDtos.RentRecordView> rentViews = active == null ? List.of()
                : rentRecords.findAllByAssignmentIdOrderByBillingPeriodDesc(active.getId()).stream()
                    .filter(record -> record.getStatus() != RentStatus.VOID && record.balancePaise() > 0)
                    .map(record -> rentView(record, active.getHouseCode())).toList();
        List<PaymentDtos.PaymentSubmissionView> history = payments.findAllByTenantUserIdOrderBySubmittedAtDesc(tenantId)
                .stream().map(payment -> submissionView(payment, false, true)).toList();
        BigDecimal deposit = active == null ? null : fromPaise(active.getSecurityDepositPaise());
        return new PaymentDtos.TenantPaymentsResponse(qr, deposit, rentViews, history);
    }

    @Transactional
    public PaymentDtos.UploadedQr replaceOwnerQr(String ownerId, MultipartFile file, String upiId) {
        ImageFile image = imageValidator.validate(file, QR_MAX_BYTES);
        if (upiId != null && upiId.length() > 200) throw badRequest("UPI ID is too long.");
        String key = "owner-qr/" + UUID.randomUUID() + "." + image.extension();
        storage.uploadPrivateObject(key, image.bytes(), image.contentType());
        try {
            OwnerPaymentSettings settings = paymentSettings.findById(1)
                    .orElseGet(() -> new OwnerPaymentSettings(ownerId, normalize(upiId), key));
            if (!settings.getOwnerUserId().equals(ownerId)) throw ApiException.forbidden("Only the configured house owner can update the UPI QR code.");
            String previous = settings.getQrObjectKey();
            settings.replaceQr(key, normalize(upiId));
            paymentSettings.saveAndFlush(settings);
            auditEvents.save(new AuditEvent(ownerId, "OWNER_PAYMENT_QR_UPDATED", "OWNER_PAYMENT_SETTINGS", "1", json(Map.of("contentType", image.contentType()))));
            if (previous != null && !previous.equals(key)) {
                // Keep old private objects for recovery; no old object key is exposed to clients.
            }
            return new PaymentDtos.UploadedQr(settings.getUpiId(), storage.createSignedReadUrl(key, QR_SIGNED_URL_SECONDS), QR_SIGNED_URL_SECONDS);
        } catch (RuntimeException exception) {
            storage.deletePrivateObject(key);
            throw exception;
        }
    }

    @Transactional(readOnly = true)
    public PaymentDtos.QrCode ownerQr(String ownerId) {
        OwnerPaymentSettings settings = paymentSettings.findById(1).orElse(null);
        if (settings == null || settings.getQrObjectKey() == null) return null;
        if (!settings.getOwnerUserId().equals(ownerId)) {
            throw ApiException.forbidden("Only the configured house owner can view the UPI QR code.");
        }
        return new PaymentDtos.QrCode(storage.createSignedReadUrl(settings.getQrObjectKey(), QR_SIGNED_URL_SECONDS), settings.getUpiId(), QR_SIGNED_URL_SECONDS);
    }

    @Transactional(readOnly = true)
    public List<PaymentDtos.PaymentSubmissionView> ownerPayments(String statusFilter) {
        List<PaymentSubmission> result;
        if (statusFilter == null || statusFilter.isBlank()) {
            result = payments.findAllByStatusOrderBySubmittedAtAsc(PaymentStatus.PENDING);
        } else if (statusFilter.equalsIgnoreCase("ALL")) {
            result = payments.findAllByOrderBySubmittedAtDesc();
        } else {
            PaymentStatus status;
            try { status = PaymentStatus.valueOf(statusFilter.trim().toUpperCase(java.util.Locale.ROOT)); }
            catch (IllegalArgumentException exception) { throw badRequest("Status must be PENDING, VERIFIED, REJECTED, or ALL."); }
            result = status == PaymentStatus.PENDING ? payments.findAllByStatusOrderBySubmittedAtAsc(status)
                    : payments.findAllByStatusOrderBySubmittedAtDesc(status);
        }
        return result.stream().map(payment -> submissionView(payment, true, true)).toList();
    }

    @Transactional
    public PaymentDtos.SubmissionCreated submitProof(String tenantId, String rentRecordId, BigDecimal amount,
                                                      LocalDate paidOn, MultipartFile file) {
        TenantAssignment active = assignments.findFirstByTenantUserIdAndStatus(tenantId, AssignmentStatus.ACTIVE)
                .orElseThrow(() -> ApiException.notFound("An active house assignment is required to submit rent proof."));
        RentRecord rent = rentRecords.findByIdAndAssignmentId(rentRecordId, active.getId())
                .orElseThrow(() -> ApiException.notFound("Rent record not found."));
        if (rent.getStatus() != RentStatus.PENDING || rent.balancePaise() <= 0) throw ApiException.conflict("This rent record has no outstanding balance.");
        if (payments.existsByRentRecordIdAndStatus(rentRecordId, PaymentStatus.PENDING)) throw ApiException.conflict("A payment proof is already awaiting review for this rent record.");
        if (payments.existsByRentRecordIdAndStatus(rentRecordId, PaymentStatus.VERIFIED)) throw ApiException.conflict("This rent record already has a verified payment.");
        if (amount == null) throw badRequest("Payment amount is required.");
        long amountPaise = toPaise(amount);
        if (amountPaise != rent.balancePaise()) throw badRequest("Submitted amount must match the rent balance shown by the server.");
        if (paidOn == null || paidOn.isAfter(LocalDate.now(ZoneId.of("Asia/Kolkata")))) throw badRequest("Payment date must be today or earlier.");
        UserAccount owner = users.findAllByRoleAndAccountStatus(UserRole.OWNER, AccountStatus.ACTIVE).stream().findFirst()
                .orElseThrow(() -> ApiException.unavailable("The owner account is not configured yet."));
        ImageFile image = imageValidator.validate(file, PROOF_MAX_BYTES);
        String paymentId = UUID.randomUUID().toString();
        String key = "payment-proofs/" + paymentId + "/" + UUID.randomUUID() + "." + image.extension();
        storage.uploadPrivateObject(key, image.bytes(), image.contentType());
        try {
            PaymentSubmission submission = payments.saveAndFlush(new PaymentSubmission(paymentId, rent.getId(), tenantId,
                    amountPaise, paidOn.toString(), key));
            verificationEvents.save(new PaymentVerificationEvent(paymentId, tenantId, "SUBMITTED", null));
            String houseCode = active.getHouseCode();
            notifications.create(owner.getId(), "PAYMENT_SUBMITTED", "Payment proof submitted",
                    "A tenant submitted payment proof for " + houseCode + " rent period " + rent.getBillingPeriod() + ".",
                    "PAYMENT_SUBMISSION", paymentId);
            auditEvents.save(new AuditEvent(tenantId, "PAYMENT_PROOF_SUBMITTED", "PAYMENT_SUBMISSION", paymentId,
                    json(Map.of("rentRecordId", rent.getId(), "amountPaise", amountPaise, "billingPeriod", rent.getBillingPeriod()))));
            return new PaymentDtos.SubmissionCreated(submission.getId(), rent.getId(), fromPaise(amountPaise), CURRENCY,
                    submission.getStatus().name(), submission.getSubmittedAt(), "1-2 days; owner review required");
        } catch (RuntimeException exception) {
            storage.deletePrivateObject(key);
            throw exception;
        }
    }

    @Transactional
    public PaymentDtos.PaymentSubmissionView review(String ownerId, String paymentId, PaymentDtos.VerificationRequest request) {
        PaymentSubmission submission = payments.findById(paymentId)
                .orElseThrow(() -> ApiException.notFound("Payment submission not found."));
        if (submission.getStatus() != PaymentStatus.PENDING) throw ApiException.conflict("This payment submission has already been reviewed.");
        String reason = request.normalizedRejectionReason();
        if (request.decision() == Decision.REJECTED && (reason == null || reason.length() < 3)) {
            throw badRequest("A rejection reason is required.");
        }
        String now = Instant.now().toString();
        String status = request.decision().name();
        int changed = payments.reviewPending(paymentId, status, ownerId, now,
                request.decision() == Decision.VERIFIED ? trimToNull(request.remarks()) : null,
                request.decision() == Decision.REJECTED ? reason : null);
        if (changed != 1) throw ApiException.conflict("This payment submission has already been reviewed.");

        if (request.decision() == Decision.VERIFIED) {
            RentRecord rent = rentRecords.findById(submission.getRentRecordId())
                    .orElseThrow(() -> ApiException.notFound("Rent record not found."));
            if (rent.getStatus() != RentStatus.PENDING || rent.balancePaise() != submission.getAmountPaise()) {
                throw ApiException.conflict("The rent balance changed; this payment cannot be verified.");
            }
            rent.markPaid(now);
            rentRecords.save(rent);
        }

        verificationEvents.save(new PaymentVerificationEvent(paymentId, ownerId, status,
                request.decision() == Decision.REJECTED ? reason : trimToNull(request.remarks())));
        UserAccount tenant = users.findById(submission.getTenantUserId())
                .orElseThrow(() -> ApiException.notFound("Tenant account not found."));
        String title = request.decision() == Decision.VERIFIED ? "Payment verified" : "Payment proof rejected";
        String body = request.decision() == Decision.VERIFIED
                ? "Your payment for " + rentRecords.findById(submission.getRentRecordId()).orElseThrow().getBillingPeriod() + " was verified."
                : "Your payment proof was rejected. Reason: " + reason;
        notifications.create(tenant.getId(), request.decision() == Decision.VERIFIED ? "PAYMENT_VERIFIED" : "PAYMENT_REJECTED",
                title, body, "PAYMENT_SUBMISSION", paymentId);
        auditEvents.save(new AuditEvent(ownerId, "PAYMENT_" + status, "PAYMENT_SUBMISSION", paymentId,
                json(Map.of("tenantUserId", tenant.getId(), "remarks", request.decision() == Decision.REJECTED ? reason : safe(trimToNull(request.remarks()))))));
        PaymentSubmission updated = payments.findById(paymentId).orElseThrow();
        return submissionView(updated, true, false);
    }

    @Transactional(readOnly = true)
    public String tenantProofUrl(String tenantId, String paymentId) {
        PaymentSubmission submission = payments.findByIdAndTenantUserId(paymentId, tenantId)
                .orElseThrow(() -> ApiException.notFound("Payment submission not found."));
        return storage.createSignedReadUrl(submission.getProofObjectKey());
    }

    @Transactional(readOnly = true)
    public String ownerProofUrl(String paymentId) {
        PaymentSubmission submission = payments.findById(paymentId)
                .orElseThrow(() -> ApiException.notFound("Payment submission not found."));
        return storage.createSignedReadUrl(submission.getProofObjectKey());
    }

    @Transactional(readOnly = true)
    public PaymentDtos.VerificationHistory history(String paymentId) {
        if (!payments.existsById(paymentId)) throw ApiException.notFound("Payment submission not found.");
        List<PaymentDtos.VerificationEventView> events = verificationEvents.findAllByPaymentSubmissionIdOrderByOccurredAtAsc(paymentId).stream()
                .map(event -> new PaymentDtos.VerificationEventView(event.getAction(),
                        users.findById(event.getActorUserId()).map(UserAccount::getFullName).orElse("Unknown"),
                        event.getRemarks(), event.getOccurredAt())).toList();
        return new PaymentDtos.VerificationHistory(paymentId, events);
    }

    private PaymentDtos.RentRecordView rentView(RentRecord record, String houseCode) {
        return new PaymentDtos.RentRecordView(record.getId(), houseCode, record.getBillingPeriod(), fromPaise(record.getAmountDuePaise()),
                fromPaise(record.getAmountPaidPaise()), fromPaise(record.balancePaise()), fromPaise(record.getRentAmountPaise()),
                fromPaise(record.getMaintenanceAmountPaise()), record.getCurrency(), record.getDueDate(), record.getStatus().name());
    }

    private PaymentDtos.PaymentSubmissionView submissionView(PaymentSubmission item, boolean includeTenant, boolean includeProof) {
        RentRecord rent = rentRecords.findById(item.getRentRecordId()).orElseThrow(() -> ApiException.notFound("Rent record not found."));
        TenantAssignment assignment = assignments.findById(rent.getAssignmentId()).orElseThrow(() -> ApiException.notFound("House assignment not found."));
        String tenantName = includeTenant ? users.findById(item.getTenantUserId()).map(UserAccount::getFullName).orElse(null) : null;
        String proof = includeProof ? storage.createSignedReadUrl(item.getProofObjectKey()) : null;
        return new PaymentDtos.PaymentSubmissionView(item.getId(), item.getRentRecordId(), item.getTenantUserId(), tenantName,
                assignment.getHouseCode(), rent.getBillingPeriod(), fromPaise(item.getAmountPaise()), CURRENCY, item.getPaidOn(),
                item.getStatus().name(), item.getSubmittedAt(), item.getReviewedAt(), item.getOwnerRemarks(), item.getRejectionReason(), proof);
    }

    private long toPaise(BigDecimal amount) {
        try {
            long value = amount.setScale(2, RoundingMode.UNNECESSARY).movePointRight(2).longValueExact();
            if (value <= 0) throw badRequest("Payment amount must be greater than zero.");
            return value;
        } catch (ArithmeticException exception) {
            throw badRequest("Payment amount must be a valid INR amount with at most two decimal places.");
        }
    }
    private static BigDecimal fromPaise(long value) { return BigDecimal.valueOf(value, 2); }
    private static String normalize(String value) { return value == null || value.isBlank() ? null : value.trim(); }
    private static String trimToNull(String value) { return normalize(value); }
    private static String safe(String value) { return value == null ? "" : value; }
    private String json(Map<String, ?> details) {
        try { return objectMapper.writeValueAsString(details); }
        catch (JsonProcessingException exception) { return "{}"; }
    }
    private static ApiException badRequest(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PAYMENT_REQUEST", message);
    }
}
