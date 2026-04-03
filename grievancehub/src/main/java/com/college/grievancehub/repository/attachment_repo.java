package com.college.grievancehub.repository;

import com.college.grievancehub.model.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface attachment_repo extends JpaRepository<Attachment, Long> {
    List<Attachment> findByGrievanceId(Long grievanceId);
    int countByGrievanceId(Long grievanceId);
}
