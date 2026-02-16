package com.college.grievancehub.repository;

import com.college.grievancehub.model.feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface feedback_repo extends JpaRepository<feedback, Long> {
}