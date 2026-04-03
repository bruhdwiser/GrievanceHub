package com.college.grievancehub.service;

import com.college.grievancehub.dto.GrievanceRequest;
import com.college.grievancehub.dto.GrievanceResponse;
import com.college.grievancehub.dto.StatusUpdateRequest;
import com.college.grievancehub.model.categories;
import com.college.grievancehub.model.grievance;
import com.college.grievancehub.model.status_log;
import com.college.grievancehub.model.user;
import com.college.grievancehub.repository.category_repo;
import com.college.grievancehub.repository.grieve_repo;
import com.college.grievancehub.repository.status_log_repo;
import com.college.grievancehub.repository.user_repo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for grievance operations (CRUD, status updates)
 */
@Service
public class GrievanceService {
    
    @Autowired
    private grieve_repo grievanceRepository;
    
    @Autowired
    private user_repo userRepository;
    
    @Autowired
    private category_repo categoryRepository;
    
    @Autowired
    private status_log_repo statusLogRepository;
    
    /**
     * Create a new grievance
     * @param request Grievance details
     * @return Created grievance
     */
    @Transactional
    public grievance createGrievance(GrievanceRequest request) {
        // Fetch related entities
        user u = userRepository.findById(request.getUserId())
            .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUserId()));
        
        categories category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new RuntimeException("Category not found with id: " + request.getCategoryId()));
        
        // Create new grievance
        grievance g = new grievance();
        g.setTitle(request.getTitle());
        g.setDescription(request.getDescription());
        g.setCategory(category);
        g.setUser(u);
        g.setStatus("PENDING");
        g.setPriority(request.getPriority() != null ? request.getPriority() : "MEDIUM");
        
        return grievanceRepository.save(g);
    }
    
    /**
     * Get all grievances with full details
     * @return List of grievance responses
     */
    public List<GrievanceResponse> getAllGrievances() {
        return grievanceRepository.findAll().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Get grievances by user ID
     * @param userId User ID
     * @return List of user's grievances
     */
    public List<GrievanceResponse> getGrievancesByUserId(Long userId) {
        return grievanceRepository.findByUserId(userId).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Get grievances by status
     * @param status Status to filter by
     * @return List of grievances with that status
     */
    public List<GrievanceResponse> getGrievancesByStatus(String status) {
        return grievanceRepository.findByStatus(status).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Get single grievance by ID
     * @param id Grievance ID
     * @return Grievance response
     */
    public GrievanceResponse getGrievanceById(Long id) {
        grievance g = grievanceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Grievance not found with id: " + id));
        return convertToResponse(g);
    }
    
    /**
     * Update grievance status and create status log
     * @param id Grievance ID
     * @param request Status update details
     * @return Updated grievance
     */
    @Transactional
    public grievance updateGrievanceStatus(Long id, StatusUpdateRequest request) {
        // Fetch grievance
        grievance g = grievanceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Grievance not found with id: " + id));
        
        // Fetch user who is updating
        user updatedBy = userRepository.findById(request.getUpdatedBy())
            .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUpdatedBy()));
        
        // Store old status
        String oldStatus = g.getStatus();
        
        // Update status
        g.setStatus(request.getNewStatus());
        
        // Create status log entry
        status_log log = new status_log();
        log.setGrievance(g);
        log.setOldStatus(oldStatus);
        log.setNewStatus(request.getNewStatus());
        log.setUpdatedBy(updatedBy);
        log.setRemarks(request.getRemarks());
        statusLogRepository.save(log);
        
        // Save updated grievance
        return grievanceRepository.save(g);
    }
    
    /**
     * Convert grievance entity to GrievanceResponse DTO
     * @param g grievance entity
     * @return GrievanceResponse DTO
     */
    private GrievanceResponse convertToResponse(grievance g) {
        return new GrievanceResponse(
            g.getId(),
            g.getTitle(),
            g.getDescription(),
            g.getCategory().getName(),
            g.getUser().getFullName(),
            g.getUser().getEmail(),
            g.getStatus(),
            g.getPriority(),
            g.getCreatedAt(),
            g.getUpdatedAt()
        );
    }
}
