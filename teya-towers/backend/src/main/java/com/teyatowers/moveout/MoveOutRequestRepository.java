package com.teyatowers.moveout;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MoveOutRequestRepository extends JpaRepository<MoveOutRequest, String> {
    List<MoveOutRequest> findAllByTenantUserIdOrderByCreatedAtDesc(String tenantUserId);
}
