package com.teyatowers.user;

import com.teyatowers.common.ApiException;
import com.teyatowers.auth.OtpDelivery;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class TenantCredentialEmailService implements OtpDelivery {
    private static final Logger log = LoggerFactory.getLogger(TenantCredentialEmailService.class);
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
        String maskedRecipient = maskAddress(destination);
        log.info("SMTP email delivery started; recipient={}", maskedRecipient);
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(destination);
            helper.setSubject(subject);
            helper.setText(body, false);
            mailSender.send(message);
            log.info("SMTP email delivery succeeded; recipient={}", maskedRecipient);
        } catch (MailAuthenticationException exception) {
            log.error("SMTP authentication failed; recipient={}. Check the Gmail username and App Password configured in the backend.", maskedRecipient);
            throw ApiException.unavailable("Email provider authentication failed. Check SMTP_USERNAME and the Gmail App Password in the backend environment.");
        } catch (MailException exception) {
            if (hasAuthenticationFailure(exception)) {
                log.error("SMTP authentication failed; recipient={}. Check the Gmail username and App Password configured in the backend.", maskedRecipient);
                throw ApiException.unavailable("Email provider authentication failed. Check SMTP_USERNAME and the Gmail App Password in the backend environment.");
            }
            boolean connectionFailure = hasConnectionFailure(exception);
            String failureType = connectionFailure ? "connection" : "delivery";
            log.error("SMTP {} failure; recipient={}, causeType={}", failureType, maskedRecipient, rootCauseType(exception));
            throw ApiException.unavailable(connectionFailure
                    ? "The email server could not be reached. Check SMTP_HOST, SMTP_PORT, and Render outbound SMTP access."
                    : "The SMTP server rejected the email. Check the Gmail account, sender address, and message delivery settings.");
        } catch (MessagingException exception) {
            log.error("SMTP message construction failed; recipient={}, causeType={}", maskedRecipient, exception.getClass().getSimpleName());
            throw ApiException.unavailable("The email could not be sent. Try again.");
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

    private static boolean hasConnectionFailure(Throwable exception) {
        for (Throwable cause = exception; cause != null; cause = cause.getCause()) {
            if (cause instanceof java.net.ConnectException
                    || cause instanceof java.net.SocketException
                    || cause instanceof java.net.SocketTimeoutException
                    || cause instanceof java.net.UnknownHostException) return true;
        }
        return false;
    }

    private static boolean hasAuthenticationFailure(Throwable exception) {
        for (Throwable cause = exception; cause != null; cause = cause.getCause()) {
            if (cause instanceof MailAuthenticationException
                    || cause.getClass().getSimpleName().equals("AuthenticationFailedException")) return true;
        }
        return false;
    }

    private static String rootCauseType(Throwable exception) {
        Throwable cause = exception;
        while (cause.getCause() != null && cause.getCause() != cause) cause = cause.getCause();
        return cause.getClass().getSimpleName();
    }
}
