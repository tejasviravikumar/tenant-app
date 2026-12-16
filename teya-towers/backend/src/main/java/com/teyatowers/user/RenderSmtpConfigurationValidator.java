package com.teyatowers.user;

import jakarta.annotation.PostConstruct;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("render")
public class RenderSmtpConfigurationValidator {
    private final String host;
    private final int port;
    private final String username;
    private final String password;
    private final boolean auth;
    private final boolean startTls;
    private final String fromAddress;

    public RenderSmtpConfigurationValidator(
            @Value("${spring.mail.host:}") String host,
            @Value("${spring.mail.port:587}") int port,
            @Value("${spring.mail.username:}") String username,
            @Value("${spring.mail.password:}") String password,
            @Value("${spring.mail.properties.mail.smtp.auth:true}") boolean auth,
            @Value("${spring.mail.properties.mail.smtp.starttls.enable:true}") boolean startTls,
            @Value("${app.email.from-address:}") String fromAddress) {
        this.host = host;
        this.port = port;
        this.username = username;
        this.password = password;
        this.auth = auth;
        this.startTls = startTls;
        this.fromAddress = fromAddress;
    }

    @PostConstruct
    void validate() {
        if (host.isBlank()) throw invalid("SMTP_HOST is required.");
        if (port != 587) throw invalid("SMTP_PORT must be 587 for Gmail STARTTLS.");
        if (username.isBlank()) throw invalid("SMTP_USERNAME is required.");
        if (password.isBlank()) throw invalid("SMTP_PASSWORD is required; use a Gmail App Password.");
        if (fromAddress.isBlank()) throw invalid("EMAIL_FROM_ADDRESS is required.");
        if (!host.equalsIgnoreCase("smtp.gmail.com")) throw invalid("SMTP_HOST must be smtp.gmail.com.");
        if (!auth) throw invalid("SMTP_AUTH must be true for Gmail SMTP.");
        if (!startTls) throw invalid("SMTP_STARTTLS must be true for Gmail on port 587.");
        if (!username.trim().toLowerCase(Locale.ROOT).equals(fromAddress.trim().toLowerCase(Locale.ROOT))) {
            throw invalid("EMAIL_FROM_ADDRESS must match SMTP_USERNAME for Gmail SMTP.");
        }
    }

    private IllegalStateException invalid(String message) {
        return new IllegalStateException("Invalid Render SMTP configuration: " + message);
    }
}
