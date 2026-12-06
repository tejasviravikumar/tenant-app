package com.teyatowers.payment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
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
import com.teyatowers.storage.SupabaseStorageService;
import com.teyatowers.user.AccountStatus;
import com.teyatowers.user.UserAccount;
import com.teyatowers.user.UserAccountRepository;
import com.teyatowers.user.UserRole;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

class PaymentServiceTest {
    private final TenantAssignmentRepository assignments = mock(TenantAssignmentRepository.class);
    private final RentRecordRepository rentRecords = mock(RentRecordRepository.class);
    private final PaymentSubmissionRepository payments = mock(PaymentSubmissionRepository.class);
    private final OwnerPaymentSettingsRepository paymentSettings = mock(OwnerPaymentSettingsRepository.class);
    private final PaymentVerificationEventRepository verificationEvents = mock(PaymentVerificationEventRepository.class);
    private final UserAccountRepository users = mock(UserAccountRepository.class);
    private final AuditEventRepository auditEvents = mock(AuditEventRepository.class);
    private final SupabaseStorageService storage = mock(SupabaseStorageService.class);
    private final ImageUploadValidator imageValidator = mock(ImageUploadValidator.class);
    private final NotificationService notifications = mock(NotificationService.class);
    private final PaymentService service = new PaymentService(assignments, rentRecords, payments, paymentSettings,
            verificationEvents, users, auditEvents, storage, imageValidator, notifications, new ObjectMapper());

    @BeforeEach
    void clearMocks() {
        org.mockito.Mockito.reset(assignments, rentRecords, payments, paymentSettings, verificationEvents,
                users, auditEvents, storage, imageValidator, notifications);
    }

    @Test
    void submissionStartsPendingAndDoesNotChangeRent() {
        TenantAssignment assignment = mock(TenantAssignment.class);
        RentRecord rent = mock(RentRecord.class);
        UserAccount owner = mock(UserAccount.class);
        when(assignment.getId()).thenReturn("assignment-1");
        when(assignment.getHouseCode()).thenReturn("FF1");
        when(rent.getId()).thenReturn("rent-1");
        when(rent.getStatus()).thenReturn(RentStatus.PENDING);
        when(rent.getBillingPeriod()).thenReturn("2026-12");
        when(rent.balancePaise()).thenReturn(12_345L);
        when(owner.getId()).thenReturn("owner-1");
        when(assignments.findFirstByTenantUserIdAndStatus("tenant-1", AssignmentStatus.ACTIVE)).thenReturn(Optional.of(assignment));
        when(rentRecords.findByIdAndAssignmentId("rent-1", "assignment-1")).thenReturn(Optional.of(rent));
        when(payments.existsByRentRecordIdAndStatus("rent-1", PaymentStatus.PENDING)).thenReturn(false);
        when(payments.existsByRentRecordIdAndStatus("rent-1", PaymentStatus.VERIFIED)).thenReturn(false);
        when(users.findAllByRoleAndAccountStatus(UserRole.OWNER, AccountStatus.ACTIVE)).thenReturn(List.of(owner));
        when(imageValidator.validate(any(), eq(10L * 1024 * 1024)))
                .thenReturn(new ImageUploadValidator.ImageFile(new byte[] {1}, "image/png", "png"));
        when(payments.saveAndFlush(any(PaymentSubmission.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        PaymentDtos.SubmissionCreated created = service.submitProof("tenant-1", "rent-1", new BigDecimal("123.45"),
                LocalDate.now(ZoneId.of("Asia/Kolkata")), new MockMultipartFile("proof", "proof.png", "image/png", new byte[] {1}));

        assertEquals("PENDING", created.status());
        assertEquals(new BigDecimal("123.45"), created.amount());
        assertEquals("1-2 days; owner review required", created.expectedReviewTime());
        verify(notifications).create(eq("owner-1"), eq("PAYMENT_SUBMITTED"), anyString(), anyString(),
                eq("PAYMENT_SUBMISSION"), anyString());
        verify(rentRecords, never()).save(any());
        verify(storage).uploadPrivateObject(anyString(), any(), eq("image/png"));
    }

    @Test
    void tenantCannotSubmitProofForAnotherTenantsRentRecord() {
        TenantAssignment assignment = mock(TenantAssignment.class);
        when(assignment.getId()).thenReturn("tenant-1-assignment");
        when(assignments.findFirstByTenantUserIdAndStatus("tenant-1", AssignmentStatus.ACTIVE)).thenReturn(Optional.of(assignment));
        when(rentRecords.findByIdAndAssignmentId("rent-owned-by-someone-else", "tenant-1-assignment"))
                .thenReturn(Optional.empty());

        ApiException error = assertThrows(ApiException.class, () -> service.submitProof("tenant-1",
                "rent-owned-by-someone-else", new BigDecimal("100.00"), LocalDate.now(), mock(org.springframework.web.multipart.MultipartFile.class)));

        assertEquals(HttpStatus.NOT_FOUND, error.status());
        verify(storage, never()).uploadPrivateObject(anyString(), any(), anyString());
        verify(payments, never()).saveAndFlush(any());
    }

    @Test
    void tenantCannotRequestAnotherTenantsProofUrl() {
        when(payments.findByIdAndTenantUserId("payment-owned-by-someone-else", "tenant-1"))
                .thenReturn(Optional.empty());

        ApiException error = assertThrows(ApiException.class,
                () -> service.tenantProofUrl("tenant-1", "payment-owned-by-someone-else"));

        assertEquals(HttpStatus.NOT_FOUND, error.status());
        verify(storage, never()).createSignedReadUrl(anyString());
    }

    @Test
    void ownerApprovalUpdatesRentWithinTheVerificationWorkflow() {
        PaymentSubmission pending = submission("PENDING");
        PaymentSubmission verified = submission("VERIFIED");
        RentRecord rent = mock(RentRecord.class);
        TenantAssignment assignment = mock(TenantAssignment.class);
        UserAccount tenant = mock(UserAccount.class);
        when(payments.findById("payment-1")).thenReturn(Optional.of(pending)).thenReturn(Optional.of(verified));
        when(payments.reviewPending(eq("payment-1"), eq("VERIFIED"), eq("owner-1"), anyString(), eq("Checked"), eq(null)))
                .thenReturn(1);
        when(rentRecords.findById("rent-1")).thenReturn(Optional.of(rent));
        when(rent.getStatus()).thenReturn(RentStatus.PENDING);
        when(rent.balancePaise()).thenReturn(12_345L);
        when(rent.getAssignmentId()).thenReturn("assignment-1");
        when(rent.getBillingPeriod()).thenReturn("2026-12");
        when(assignment.getHouseCode()).thenReturn("FF1");
        when(assignments.findById("assignment-1")).thenReturn(Optional.of(assignment));
        when(users.findById("tenant-1")).thenReturn(Optional.of(tenant));
        when(tenant.getId()).thenReturn("tenant-1");
        when(tenant.getFullName()).thenReturn("Tenant One");

        PaymentDtos.PaymentSubmissionView result = service.review("owner-1", "payment-1",
                new PaymentDtos.VerificationRequest(Decision.VERIFIED, "Checked", null));

        assertEquals("VERIFIED", result.status());
        verify(rent).markPaid(anyString());
        verify(rentRecords).save(rent);
        verify(notifications).create(eq("tenant-1"), eq("PAYMENT_VERIFIED"), anyString(), anyString(),
                eq("PAYMENT_SUBMISSION"), eq("payment-1"));
        verify(payments).reviewPending(eq("payment-1"), eq("VERIFIED"), eq("owner-1"), anyString(), eq("Checked"), eq(null));
    }

    @Test
    void repeatedVerificationIsRejectedWithoutAnotherStatusUpdate() {
        PaymentSubmission alreadyReviewed = submission("VERIFIED");
        when(payments.findById("payment-1")).thenReturn(Optional.of(alreadyReviewed));

        ApiException error = assertThrows(ApiException.class, () -> service.review("owner-1", "payment-1",
                new PaymentDtos.VerificationRequest(Decision.VERIFIED, null, null)));

        assertEquals(HttpStatus.CONFLICT, error.status());
        verify(payments, never()).reviewPending(anyString(), anyString(), anyString(), anyString(), any(), any());
    }

    @Test
    void rejectionRetainsReasonAndDoesNotChangeRent() {
        PaymentSubmission pending = submission("PENDING");
        PaymentSubmission rejected = submission("REJECTED");
        when(rejected.getOwnerRemarks()).thenReturn(null);
        when(rejected.getRejectionReason()).thenReturn("Wrong rent amount");
        RentRecord rent = mock(RentRecord.class);
        TenantAssignment assignment = mock(TenantAssignment.class);
        UserAccount tenant = mock(UserAccount.class);
        when(payments.findById("payment-1")).thenReturn(Optional.of(pending)).thenReturn(Optional.of(rejected));
        when(payments.reviewPending(eq("payment-1"), eq("REJECTED"), eq("owner-1"), anyString(), eq(null), eq("Wrong rent amount")))
                .thenReturn(1);
        when(rentRecords.findById("rent-1")).thenReturn(Optional.of(rent));
        when(rent.getAssignmentId()).thenReturn("assignment-1");
        when(rent.getBillingPeriod()).thenReturn("2026-12");
        when(assignment.getHouseCode()).thenReturn("FF1");
        when(assignments.findById("assignment-1")).thenReturn(Optional.of(assignment));
        when(users.findById("tenant-1")).thenReturn(Optional.of(tenant));
        when(tenant.getId()).thenReturn("tenant-1");
        when(tenant.getFullName()).thenReturn("Tenant One");

        PaymentDtos.PaymentSubmissionView result = service.review("owner-1", "payment-1",
                new PaymentDtos.VerificationRequest(Decision.REJECTED, null, "Wrong rent amount"));

        assertEquals("REJECTED", result.status());
        assertEquals("Wrong rent amount", result.rejectionReason());
        verify(rentRecords, never()).save(any());
        verify(notifications).create(eq("tenant-1"), eq("PAYMENT_REJECTED"), anyString(),
                eq("Your payment proof was rejected. Reason: Wrong rent amount"), eq("PAYMENT_SUBMISSION"), eq("payment-1"));
    }

    private PaymentSubmission submission(String status) {
        PaymentSubmission item = mock(PaymentSubmission.class);
        when(item.getId()).thenReturn("payment-1");
        when(item.getRentRecordId()).thenReturn("rent-1");
        when(item.getTenantUserId()).thenReturn("tenant-1");
        when(item.getAmountPaise()).thenReturn(12_345L);
        when(item.getPaidOn()).thenReturn("2026-12-05");
        when(item.getStatus()).thenReturn(PaymentStatus.valueOf(status));
        when(item.getSubmittedAt()).thenReturn("2026-12-05T12:00:00Z");
        when(item.getReviewedAt()).thenReturn("2026-12-05T12:30:00Z");
        when(item.getOwnerRemarks()).thenReturn("Checked");
        when(item.getRejectionReason()).thenReturn(null);
        return item;
    }
}
