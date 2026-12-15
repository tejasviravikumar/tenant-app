package com.teyatowers.user;

import com.teyatowers.common.ApiException;
import com.teyatowers.auth.OtpDelivery;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

@Service
public class TenantCredentialEmailService implements OtpDelivery {
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String fromAddress;

    public TenantCredentialEmailService(ObjectProvider<JavaMailSender> mailSenderProvider,
                                       @Value("${app.email.from-address:}") String fromAddress) {
        this.mailSenderProvider = mailSenderProvider;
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
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || fromAddress == null || fromAddress.isBlank()) {
            throw ApiException.unavailable("Email delivery is not configured. Add SMTP settings and EMAIL_FROM_ADDRESS to the backend environment.");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(destination);
            helper.setSubject(subject);
            helper.setText(body, false);
            mailSender.send(message);
        } catch (MailException | MessagingException exception) {
            org.slf4j.LoggerFactory.getLogger(TenantCredentialEmailService.class).error("SMTP email delivery failed.", exception);
            throw ApiException.unavailable("The email could not be sent. Try again.");
        }
    }
}
