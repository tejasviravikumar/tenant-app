package com.teyatowers.house;

import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenantAssignmentRepository extends JpaRepository<TenantAssignment, String> {
    Optional<TenantAssignment> findFirstByTenantUserIdAndStatus(String tenantUserId, AssignmentStatus status);
    Optional<TenantAssignment> findFirstByTenantUserIdAndStatusOrderByMoveInDateDesc(String tenantUserId, AssignmentStatus status);
    Optional<TenantAssignment> findFirstByHouseCodeAndStatusOrderByMoveInDateDesc(String houseCode, AssignmentStatus status);
    List<TenantAssignment> findAllByTenantUserIdOrderByMoveInDateDesc(String tenantUserId);
}
