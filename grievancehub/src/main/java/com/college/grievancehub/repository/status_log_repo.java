package com.college.grievancehub.repository;

import com.college.grievancehub.model.status_log;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface status_log_repo extends JpaRepository<status_log, Long> {
    List<status_log> findByGrievanceId(Long grievanceId);
}