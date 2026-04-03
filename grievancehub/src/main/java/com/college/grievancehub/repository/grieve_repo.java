package com.college.grievancehub.repository;

import com.college.grievancehub.model.grievance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface grieve_repo extends JpaRepository<grievance, Long> {
    List<grievance> findByUserId(Long userId);
    List<grievance> findByStatus(String status);
    List<grievance> findByCategoryId(Long categoryId);

    /** Find grievance by unique tracking token (for anonymous tracking) */
    Optional<grievance> findByTrackingToken(String trackingToken);

    /** Find overdue grievances that haven't been resolved/closed yet */
    List<grievance> findByStatusInAndDueDateBefore(List<String> statuses, LocalDateTime date);

    /** Find grievances assigned to a specific user */
    List<grievance> findByAssignedToId(Long userId);

    /** Find grievances by department */
    List<grievance> findByDepartmentId(Long departmentId);
}