package com.teyatowers.auth;

import com.teyatowers.common.ApiException;
import com.teyatowers.user.AccountStatus;
import com.teyatowers.user.UserAccount;
import com.teyatowers.user.UserAccountRepository;
import com.teyatowers.user.UserRole;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PasswordResetService {
    private final UserAccountRepository users; private final PasswordResetOtpRepository otps; private final PasswordEncoder encoder;
    private final AuthSessionRepository sessions; private final ObjectProvider<OtpDelivery> delivery; private final SecureRandom random=new SecureRandom();
    public PasswordResetService(UserAccountRepository users,PasswordResetOtpRepository otps,PasswordEncoder encoder,AuthSessionRepository sessions,ObjectProvider<OtpDelivery> delivery){this.users=users;this.otps=otps;this.encoder=encoder;this.sessions=sessions;this.delivery=delivery;}
    @Transactional public void request(String email){
        OtpDelivery provider=delivery.getIfAvailable();
        if(provider==null) throw new ApiException(org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE,"OTP_DELIVERY_UNAVAILABLE","OTP delivery is not configured. Configure a verified email or SMS provider before password resets can be used.");
        UserAccount u=users.findByEmailIgnoreCase(email.trim()).filter(x->x.getRole()==UserRole.TENANT&&x.getAccountStatus()==AccountStatus.ACTIVE).orElse(null);
        if(u==null)return;
        Instant now=Instant.now(); List<PasswordResetOtp> previous=otps.findAllByUserIdAndConsumedAtIsNullOrderByCreatedAtDesc(u.getId());
        if(previous.stream().anyMatch(x->Instant.parse(x.getCreatedAt()).isAfter(now.minus(60,ChronoUnit.SECONDS)))) throw new ApiException(org.springframework.http.HttpStatus.TOO_MANY_REQUESTS,"OTP_RATE_LIMITED","Please wait before requesting another code.");
        previous.forEach(PasswordResetOtp::invalidate);
        String code=String.format("%06d",random.nextInt(1_000_000)); otps.save(new PasswordResetOtp(u.getId(),encoder.encode(code),now.plus(10,ChronoUnit.MINUTES)));
        provider.send(u.getEmail(),code);
    }
    @Transactional(noRollbackFor = ApiException.class) public void reset(AuthDtos.OtpPasswordResetRequest request){
        UserAccount u=users.findByEmailIgnoreCase(request.email().trim()).filter(x->x.getRole()==UserRole.TENANT&&x.getAccountStatus()==AccountStatus.ACTIVE).orElseThrow(()->new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST,"INVALID_OTP","The code is invalid or expired."));
        PasswordResetOtp otp=otps.findAllByUserIdAndConsumedAtIsNullOrderByCreatedAtDesc(u.getId()).stream().findFirst().orElseThrow(()->new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST,"INVALID_OTP","The code is invalid or expired."));
        if(otp.getAttempts()>=5 || !Instant.parse(otp.getExpiresAt()).isAfter(Instant.now())) throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST,"INVALID_OTP","The code is invalid or expired.");
        if(!encoder.matches(request.otp(),otp.getOtpHash())){otp.failAttempt();throw new ApiException(org.springframework.http.HttpStatus.BAD_REQUEST,"INVALID_OTP","The code is invalid or expired.");}
        if(request.newPassword().length()<6) throw new ApiException(org.springframework.http.HttpStatus.UNPROCESSABLE_ENTITY,"WEAK_PASSWORD","Password must contain at least 6 characters.");
        otp.consume(); u.setPasswordHash(encoder.encode(request.newPassword())); sessions.revokeAllActiveByUserId(u.getId(),Instant.now().toString());
    }
}
