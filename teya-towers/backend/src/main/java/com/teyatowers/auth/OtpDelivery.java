package com.teyatowers.auth;

/** Implement with a verified email/SMS provider before enabling OTP resets. */
public interface OtpDelivery {
    void send(String destination, String otp);
}
