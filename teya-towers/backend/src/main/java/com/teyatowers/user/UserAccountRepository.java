package com.teyatowers.user;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAccountRepository extends JpaRepository<UserAccount, String> {
    Optional<UserAccount> findByUsernameIgnoreCase(String username);
    Optional<UserAccount> findByEmailIgnoreCase(String email);
    boolean existsByUsernameIgnoreCase(String username);
    boolean existsByPhone(String phone);
    List<UserAccount> findAllByRoleAndAccountStatus(UserRole role, AccountStatus status);
    List<UserAccount> findAllByRole(UserRole role);
}
