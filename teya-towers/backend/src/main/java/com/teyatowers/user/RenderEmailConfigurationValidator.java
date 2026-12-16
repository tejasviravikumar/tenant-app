package com.teyatowers.user;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("render")
public class RenderEmailConfigurationValidator {
    private final String resendApiKey;
    private final String fromAddress;

    public RenderEmailConfigurationValidator(
            @Value("${app.email.resend-api-key:}") String resendApiKey,
            @Value("${app.email.from-address:}") String fromAddress) {
        this.resendApiKey = resendApiKey;
        this.fromAddress = fromAddress;
    }

    @PostConstruct
    void validate() {
        if (resendApiKey.isBlank()) {
            throw new IllegalStateException("Invalid Render email configuration: RESEND_API_KEY is required.");
        }
        if (fromAddress.isBlank()) {
            throw new IllegalStateException("Invalid Render email configuration: EMAIL_FROM_ADDRESS is required and must be a Resend-verified sender.");
        }
    }
}
