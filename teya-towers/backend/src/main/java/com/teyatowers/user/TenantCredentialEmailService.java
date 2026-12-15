package com.teyatowers.user;

import com.teyatowers.common.ApiException;
import com.teyatowers.auth.OtpDelivery;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Service
public class TenantCredentialEmailService implements OtpDelivery {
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
        sendEmail(destination, "Your Teya Towers verification code", "Your verification code is " + otp + ". It expires in 10 minutes.");
    }

    private void sendEmail(String destination, String subject, String body) {
        if (apiKey == null || apiKey.isBlank() || fromAddress == null || fromAddress.isBlank()) {
            throw ApiException.unavailable("Email delivery is not configured. Add RESEND_API_KEY and EMAIL_FROM_ADDRESS to the backend environment.");
        }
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
        } catch (RestClientResponseException exception) {
            String providerMessage = exception.getResponseBodyAsString();
            org.slf4j.LoggerFactory.getLogger(TenantCredentialEmailService.class).error(
                    "Resend rejected email delivery (HTTP {}). Provider response: {}",
                    exception.getStatusCode().value(), providerMessage.length() > 1000 ? providerMessage.substring(0, 1000) : providerMessage);
            if (exception.getStatusCode().value() == 401) {
                throw ApiException.unavailable("Resend rejected its API key (HTTP 401). Check RESEND_API_KEY in the backend environment, then redeploy.");
            }
            if (exception.getStatusCode().value() == 403) {
                throw ApiException.unavailable("Resend forbade this email (HTTP 403). Check that EMAIL_FROM_ADDRESS uses a verified domain and that the recipient is allowed for this Resend account.");
            }
            throw ApiException.unavailable("Email provider rejected delivery (HTTP " + exception.getStatusCode().value() + "). Check the sender domain and recipient in Resend.");
        } catch (ApiException exception) {
            throw exception;
        } catch (Exception exception) {
            org.slf4j.LoggerFactory.getLogger(TenantCredentialEmailService.class).error("Email delivery request failed before Resend confirmed acceptance.", exception);
            throw ApiException.unavailable("The email could not be sent. Try again.");
        }
    }
}
