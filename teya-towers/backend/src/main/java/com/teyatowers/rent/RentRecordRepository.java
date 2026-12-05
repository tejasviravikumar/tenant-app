package com.teyatowers.rent;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RentRecordRepository extends JpaRepository<RentRecord, String> {
    List<RentRecord> findAllByAssignmentIdOrderByBillingPeriodDesc(String assignmentId);
    Optional<RentRecord> findByIdAndAssignmentId(String id, String assignmentId);
}
