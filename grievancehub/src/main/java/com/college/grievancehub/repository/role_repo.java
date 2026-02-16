package com.college.grievancehub.repository;

import com.college.grievancehub.model.role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface role_repo extends JpaRepository<role, Long> {
}