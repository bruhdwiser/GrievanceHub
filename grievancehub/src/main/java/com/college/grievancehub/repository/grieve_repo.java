package com.college.grievancehub.repository;

import com.college.grievancehub.model.grievance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface grieve_repo extends JpaRepository<grievance, Long> {
    List<grievance> findByUserId(Long userId);
    List<grievance> findByStatus(String status);
    List<grievance> findByCategoryId(Long categoryId);
}