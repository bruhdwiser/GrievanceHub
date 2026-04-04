package com.college.grievancehub.service;

import com.college.grievancehub.dto.AssignFacultyRequest;
import com.college.grievancehub.dto.GrievanceRequest;
import com.college.grievancehub.dto.GrievanceResponse;
import com.college.grievancehub.dto.PriorityUpdateRequest;
import com.college.grievancehub.dto.StatusUpdateRequest;
import com.college.grievancehub.model.categories;
import com.college.grievancehub.model.grievance;
import com.college.grievancehub.model.status_log;
import com.college.grievancehub.model.user;
import com.college.grievancehub.repository.attachment_repo;
import com.college.grievancehub.repository.category_repo;
import com.college.grievancehub.repository.grieve_repo;
import com.college.grievancehub.repository.status_log_repo;
import com.college.grievancehub.repository.user_repo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for grievance operations (CRUD, status updates, anonymous submission, tracking)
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

    @Autowired
    private attachment_repo attachmentRepository;

    @Autowired
    private RoutingService routingService;
    
    /**
     * Create a new grievance (authenticated user).
     * Priority is auto-assigned. Routing is automatic.
     */
    @Transactional
    public grievance createGrievance(GrievanceRequest request) {
        user u = null;
        boolean anonymous = Boolean.TRUE.equals(request.getIsAnonymous());

        if (!anonymous) {
            if (request.getUserId() == null) {
                throw new RuntimeException("User ID is required for non-anonymous submissions");
            }
            u = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUserId()));
        }
        
        categories category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new RuntimeException("Category not found with id: " + request.getCategoryId()));
        
        grievance g = new grievance();
        g.setTitle(request.getTitle());
        g.setDescription(request.getDescription());
        g.setCategory(category);
        g.setUser(u);
        g.setStatus("PENDING");
        g.setIsAnonymous(anonymous);

        if (request.getPriority() != null && !request.getPriority().isBlank()) {
            g.setPriority(normalizePriority(request.getPriority()));
        }

        // Generate unique tracking token
        g.setTrackingToken(generateTrackingToken());
        
        // Auto-route: determines priority, department, assignee, and SLA deadline
        routingService.routeGrievance(g, request.getPriority() != null && !request.getPriority().isBlank());
        
        return grievanceRepository.save(g);
    }
    
    /**
     * Get all grievances with full details.
     */
    public List<GrievanceResponse> getAllGrievances() {
        return grievanceRepository.findAll().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Get grievances by user ID.
     */
    public List<GrievanceResponse> getGrievancesByUserId(Long userId) {
        return grievanceRepository.findByUserId(userId).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Get grievances by status.
     */
    public List<GrievanceResponse> getGrievancesByStatus(String status) {
        return grievanceRepository.findByStatus(status).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get grievances assigned to a specific user (faculty dashboard).
     */
    public List<GrievanceResponse> getGrievancesByAssignee(Long userId) {
        return grievanceRepository.findByAssignedToId(userId).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get grievances by department.
     */
    public List<GrievanceResponse> getGrievancesByDepartment(Long departmentId) {
        return grievanceRepository.findByDepartmentId(departmentId).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }
    
    /**
     * Get single grievance by ID.
     */
    public GrievanceResponse getGrievanceById(Long id) {
        grievance g = grievanceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Grievance not found with id: " + id));
        return convertToResponse(g);
    }

    /**
     * Get grievance by tracking token (public endpoint — no auth required).
     */
    public GrievanceResponse getGrievanceByToken(String token) {
        grievance g = grievanceRepository.findByTrackingToken(token)
            .orElseThrow(() -> new RuntimeException("Grievance not found with tracking token: " + token));
        return convertToResponse(g);
    }
    
    /**
     * Update grievance status and create status log.
     */
    @Transactional
    public grievance updateGrievanceStatus(Long id, StatusUpdateRequest request) {
        grievance g = grievanceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Grievance not found with id: " + id));
        
        user updatedBy = userRepository.findById(request.getUpdatedBy())
            .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUpdatedBy()));
        
        String oldStatus = g.getStatus();
        g.setStatus(request.getNewStatus());
        
        // Create status log entry (audit trail)
        status_log log = new status_log();
        log.setGrievance(g);
        log.setOldStatus(oldStatus);
        log.setNewStatus(request.getNewStatus());
        log.setUpdatedBy(updatedBy);
        log.setRemarks(request.getRemarks());
        statusLogRepository.save(log);
        
        return grievanceRepository.save(g);
    }

    /**
     * Update grievance priority and recompute SLA due date.
     */
    @Transactional
    public grievance updatePriority(Long id, PriorityUpdateRequest request) {
        grievance g = grievanceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Grievance not found with id: " + id));

        user updatedBy = userRepository.findById(request.getUpdatedBy())
            .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUpdatedBy()));

        String priority = normalizePriority(request.getPriority());
        g.setPriority(priority);
        g.setDueDate(routingService.calculateDueDate(priority));

        return grievanceRepository.save(g);
    }

    /**
     * Reassign grievance to a faculty user.
     */
    @Transactional
    public grievance reassignFaculty(Long id, AssignFacultyRequest request) {
        grievance g = grievanceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Grievance not found with id: " + id));

        user updatedBy = userRepository.findById(request.getUpdatedBy())
            .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUpdatedBy()));

        user faculty = userRepository.findById(request.getFacultyUserId())
            .orElseThrow(() -> new RuntimeException("Faculty not found with id: " + request.getFacultyUserId()));

        g.setAssignedTo(faculty);
        return grievanceRepository.save(g);
    }

    /**
     * Delete a grievance (admin action).
     */
    @Transactional
    public void deleteGrievance(Long id) {
        grievance g = grievanceRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Grievance not found with id: " + id));
        grievanceRepository.delete(g);
    }

    /**
     * Get status history (audit trail) for a grievance.
     */
    public List<status_log> getStatusHistory(Long grievanceId) {
        return statusLogRepository.findByGrievanceId(grievanceId);
    }

    /**
     * Generate a unique tracking token like GH-2026-00042.
     */
    private String generateTrackingToken() {
        String year = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy"));
        long count = grievanceRepository.count() + 1;
        String token = String.format("GH-%s-%05d", year, count);

        // Ensure uniqueness (in case of concurrent inserts)
        while (grievanceRepository.findByTrackingToken(token).isPresent()) {
            count++;
            token = String.format("GH-%s-%05d", year, count);
        }
        return token;
    }

    private String normalizePriority(String priority) {
        String value = priority.toUpperCase();
        if (!value.equals("LOW") && !value.equals("MEDIUM") && !value.equals("HIGH")) {
            throw new RuntimeException("Invalid priority: " + priority);
        }
        return value;
    }
    
    /**
     * Convert grievance entity to GrievanceResponse DTO.
     */
    private GrievanceResponse convertToResponse(grievance g) {
        GrievanceResponse r = new GrievanceResponse();
        r.setId(g.getId());
        r.setTitle(g.getTitle());
        r.setDescription(g.getDescription());
        r.setCategoryName(g.getCategory().getName());
        r.setStatus(g.getStatus());
        r.setPriority(g.getPriority());
        r.setCreatedAt(g.getCreatedAt());
        r.setUpdatedAt(g.getUpdatedAt());

        // User info (hidden for anonymous)
        if (Boolean.TRUE.equals(g.getIsAnonymous())) {
            r.setUserName("Anonymous");
            r.setUserEmail(null);
        } else if (g.getUser() != null) {
            r.setUserName(g.getUser().getFullName());
            r.setUserEmail(g.getUser().getEmail());
        } else {
            r.setUserName("Unknown");
            r.setUserEmail(null);
        }

        // New fields
        r.setTrackingToken(g.getTrackingToken());
        r.setIsAnonymous(g.getIsAnonymous());
        r.setDueDate(g.getDueDate());
        r.setIsEscalated(g.getIsEscalated());

        // Department & assignee
        if (g.getDepartment() != null) {
            r.setDepartmentName(g.getDepartment().getName());
        }
        if (g.getAssignedTo() != null) {
            r.setAssignedToName(g.getAssignedTo().getFullName());
        }

        // Attachment count
        r.setAttachmentCount(attachmentRepository.countByGrievanceId(g.getId()));

        return r;
    }
}
