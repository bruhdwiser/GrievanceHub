package com.college.grievancehub.repository;

import com.college.grievancehub.model.categories;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface category_repo extends JpaRepository<categories, Long> {
}