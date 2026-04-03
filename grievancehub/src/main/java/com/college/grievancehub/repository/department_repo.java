package com.college.grievancehub.repository;

import com.college.grievancehub.model.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface department_repo extends JpaRepository<Department, Long> {
    Optional<Department> findByName(String name);
}
