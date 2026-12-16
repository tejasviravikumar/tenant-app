package com.teyatowers.user;

import com.teyatowers.auth.OtpDelivery;
import com.teyatowers.common.ApiException;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Service
public class TenantCredentialEmailService implements OtpDelivery {
    private static final Logger log = LoggerFactory.getLogger(TenantCredentialEmailService.class);
    private final RestClient client;
    private final String apiKey;
    private final String fromAddress;

    public TenantCredentialEmailService(RestClient.Builder builder,
                                        @Value("${app.email.resend-api-key:}") String apiKey,
                                        @Value("${app.email.from-address:}") String fromAddress) {
        this.client = builder.build();
        this.apiKey = apiKey;
        this.fromAddress = fromAddress;
    }

    public void sendApprovedTenantCredentials(String email, String name, String temporaryPassword, String houseCode) {
        String body = "Hello " + name + ",\n\n"
                + "Your Teya Towers tenant profile has been approved and assigned to house " + houseCode + ".\n\n"
                + "Sign-in email: " + email + "\n"
                + "Temporary password: " + temporaryPassword + "\n\n"
                + "You will be asked to choose a new password when you first sign in. Keep this email private.";
        sendEmail(email, "Your Teya Towers tenant account is approved", body);
    }

    @Override
    public void send(String destination, String otp) {
        sendEmail(destination, "Your Teya Towers verification code",
                "Your verification code is " + otp + ". It expires in 10 minutes.");
    }

    private void sendEmail(String destination, String subject, String body) {
        if (apiKey == null || apiKey.isBlank() || fromAddress == null || fromAddress.isBlank()) {
            throw ApiException.unavailable("Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM_ADDRESS in the backend environment.");
        }

        String recipient = maskAddress(destination);
        log.info("Resend email delivery started; recipient={}", recipient);
        try {
            client.post()
                    .uri("https://api.resend.com/emails")
                    .headers(headers -> headers.setBearerAuth(apiKey))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "from", fromAddress,
                            "to", List.of(destination),
                            "subject", subject,
                            "text", body))
                    .retrieve()
                    .toBodilessEntity();
            log.info("Resend accepted email; recipient={}", recipient);
        } catch (RestClientResponseException exception) {
            int status = exception.getStatusCode().value();
            log.error("Resend rejected email; recipient={}, httpStatus={}", recipient, status);
            if (status == 401) {
                throw ApiException.unavailable("Resend rejected the API key (HTTP 401). Check RESEND_API_KEY in the backend environment.");
            }
            if (status == 403) {
                throw ApiException.unavailable("Resend forbade this email (HTTP 403). Check that EMAIL_FROM_ADDRESS is verified and this recipient is permitted for your account.");
            }
            throw ApiException.unavailable("Resend rejected email delivery (HTTP " + status + "). Check the Resend logs for this request.");
        } catch (ResourceAccessException exception) {
            log.error("Could not connect to Resend API; recipient={}, causeType={}", recipient, rootCauseType(exception));
            throw ApiException.unavailable("The email service could not be reached. Check the backend's outbound HTTPS connection and try again.");
        } catch (Exception exception) {
            log.error("Email request failed before Resend accepted it; recipient={}, errorType={}", recipient, exception.getClass().getSimpleName());
            throw ApiException.unavailable("The email could not be sent. Check the backend logs and try again.");
        }
    }

    private static String maskAddress(String address) {
        if (address == null) return "unknown";
        int at = address.indexOf('@');
        if (at <= 0 || at == address.length() - 1) return "invalid-address";
        String local = address.substring(0, at);
        String visible = local.length() <= 2 ? local.substring(0, 1) : local.substring(0, 2);
        return visible + "***@" + address.substring(at + 1);
    }

    private static String rootCauseType(Throwable exception) {
        Throwable cause = exception;
        int depth = 0;
        while (cause.getCause() != null && cause.getCause() != cause && depth++ < 16) {
            cause = cause.getCause();
        }
        return cause.getClass().getSimpleName();
    }
}
