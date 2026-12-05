package com.teyatowers.payment;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1")
public class PaymentController {
    private final PaymentService payments;

    public PaymentController(PaymentService payments) { this.payments = payments; }

    @GetMapping("/tenant/payments")
    @PreAuthorize("hasRole('TENANT')")
    public PaymentDtos.TenantPaymentsResponse tenantPayments(@AuthenticationPrincipal Jwt jwt) {
        return payments.tenantPayments(jwt.getSubject());
    }

    @PostMapping(value = "/tenant/payments/submissions", consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('TENANT')")
    public PaymentDtos.SubmissionCreated submitProof(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam("rentRecordId") String rentRecordId,
            @RequestParam("amount") BigDecimal amount,
            @RequestParam("paidOn") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate paidOn,
            @RequestParam("proof") MultipartFile proof) {
        return payments.submitProof(jwt.getSubject(), rentRecordId, amount, paidOn, proof);
    }

    @GetMapping("/tenant/payments/{paymentId}/proof-url")
    @PreAuthorize("hasRole('TENANT')")
    public SignedFileUrl tenantProof(@AuthenticationPrincipal Jwt jwt, @PathVariable String paymentId) {
        return new SignedFileUrl(payments.tenantProofUrl(jwt.getSubject(), paymentId), 60);
    }

    @PostMapping(value = "/owner/payments/qr-code", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('OWNER')")
    public PaymentDtos.UploadedQr replaceQr(@AuthenticationPrincipal Jwt jwt,
                                             @RequestParam("image") MultipartFile image,
                                             @RequestParam(value = "upiId", required = false) String upiId) {
        return payments.replaceOwnerQr(jwt.getSubject(), image, upiId);
    }

    @GetMapping("/owner/payments/qr-code")
    @PreAuthorize("hasRole('OWNER')")
    public PaymentDtos.QrCode ownerQr(@AuthenticationPrincipal Jwt jwt) {
        return payments.ownerQr(jwt.getSubject());
    }

    @GetMapping("/owner/payments")
    @PreAuthorize("hasRole('OWNER')")
    public java.util.List<PaymentDtos.PaymentSubmissionView> ownerPayments(@RequestParam(required = false) String status) {
        return payments.ownerPayments(status);
    }

    @GetMapping("/owner/payments/{paymentId}/proof-url")
    @PreAuthorize("hasRole('OWNER')")
    public SignedFileUrl ownerProof(@PathVariable String paymentId) {
        return new SignedFileUrl(payments.ownerProofUrl(paymentId), 60);
    }

    @PostMapping("/owner/payments/{paymentId}/verification")
    @PreAuthorize("hasRole('OWNER')")
    public PaymentDtos.PaymentSubmissionView verify(@AuthenticationPrincipal Jwt jwt,
            @PathVariable String paymentId, @Valid @org.springframework.web.bind.annotation.RequestBody PaymentDtos.VerificationRequest request) {
        return payments.review(jwt.getSubject(), paymentId, request);
    }

    @GetMapping("/owner/payments/{paymentId}/verification-history")
    @PreAuthorize("hasRole('OWNER')")
    public PaymentDtos.VerificationHistory history(@PathVariable String paymentId) {
        return payments.history(paymentId);
    }

    public record SignedFileUrl(String url, long expiresInSeconds) {}
}
