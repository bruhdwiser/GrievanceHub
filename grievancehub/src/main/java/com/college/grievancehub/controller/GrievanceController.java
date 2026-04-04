package com.college.grievancehub.controller;

import com.college.grievancehub.dto.AssignFacultyRequest;
import com.college.grievancehub.dto.GrievanceRequest;
import com.college.grievancehub.dto.GrievanceResponse;
import com.college.grievancehub.dto.PriorityUpdateRequest;
import com.college.grievancehub.dto.StatusUpdateRequest;
import com.college.grievancehub.model.grievance;
import com.college.grievancehub.model.status_log;
import com.college.grievancehub.service.GrievanceService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for grievance operations.
 * Includes CRUD, status updates, anonymous submission, and tracking.
 */
@RestController
@RequestMapping("/api/grievances")
@CrossOrigin(origins = "*")
public class GrievanceController {
    
    @Autowired
    private GrievanceService grievanceService;
    
    /**
     * Create a new grievance (authenticated user).
     * Priority is auto-assigned by the system.
     * POST /api/grievances
     */
    @PostMapping
    public ResponseEntity<?> createGrievance(@Valid @RequestBody GrievanceRequest request) {
        try {
            grievance g = grievanceService.createGrievance(request);
            Map<String, Object> response = new HashMap<>();
            response.put("id", g.getId());
            response.put("trackingToken", g.getTrackingToken());
            response.put("priority", g.getPriority());
            response.put("department", g.getDepartment() != null ? g.getDepartment().getName() : null);
            response.put("assignedTo", g.getAssignedTo() != null ? g.getAssignedTo().getFullName() : null);
            response.put("dueDate", g.getDueDate());
            response.put("message", "Grievance submitted successfully. Your tracking token is: " + g.getTrackingToken());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Submit an anonymous grievance (NO authentication required).
     * POST /api/grievances/anonymous
     */
    @PostMapping("/anonymous")
    public ResponseEntity<?> createAnonymousGrievance(@Valid @RequestBody GrievanceRequest request) {
        try {
            request.setIsAnonymous(true);
            request.setUserId(null);
            grievance g = grievanceService.createGrievance(request);
            Map<String, Object> response = new HashMap<>();
            response.put("trackingToken", g.getTrackingToken());
            response.put("priority", g.getPriority());
            response.put("message", "Anonymous grievance submitted. Save your tracking token to track status: " + g.getTrackingToken());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Track a grievance by its unique token (NO authentication required).
     * GET /api/grievances/track/{token}
     */
    @GetMapping("/track/{token}")
    public ResponseEntity<?> trackGrievance(@PathVariable String token) {
        try {
            GrievanceResponse response = grievanceService.getGrievanceByToken(token);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "No grievance found with tracking token: " + token);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }
    
    /**
     * Get all grievances.
     * GET /api/grievances
     */
    @GetMapping
    public ResponseEntity<List<GrievanceResponse>> getAllGrievances() {
        List<GrievanceResponse> grievances = grievanceService.getAllGrievances();
        return ResponseEntity.ok(grievances);
    }
    
    /**
     * Get grievance by ID.
     * GET /api/grievances/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<GrievanceResponse> getGrievanceById(@PathVariable Long id) {
        GrievanceResponse g = grievanceService.getGrievanceById(id);
        return ResponseEntity.ok(g);
    }
    
    /**
     * Get grievances by user ID.
     * GET /api/grievances/user/{userId}
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<GrievanceResponse>> getGrievancesByUserId(@PathVariable Long userId) {
        List<GrievanceResponse> grievances = grievanceService.getGrievancesByUserId(userId);
        return ResponseEntity.ok(grievances);
    }

    /**
     * Get grievances assigned to a specific user (for faculty dashboard).
     * GET /api/grievances/assigned/{userId}
     */
    @GetMapping("/assigned/{userId}")
    public ResponseEntity<List<GrievanceResponse>> getGrievancesByAssignee(@PathVariable Long userId) {
        List<GrievanceResponse> grievances = grievanceService.getGrievancesByAssignee(userId);
        return ResponseEntity.ok(grievances);
    }

    /**
     * Get grievances by department.
     * GET /api/grievances/department/{departmentId}
     */
    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<GrievanceResponse>> getGrievancesByDepartment(@PathVariable Long departmentId) {
        List<GrievanceResponse> grievances = grievanceService.getGrievancesByDepartment(departmentId);
        return ResponseEntity.ok(grievances);
    }
    
    /**
     * Get grievances by status.
     * GET /api/grievances/status/{status}
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<GrievanceResponse>> getGrievancesByStatus(@PathVariable String status) {
        List<GrievanceResponse> grievances = grievanceService.getGrievancesByStatus(status);
        return ResponseEntity.ok(grievances);
    }
    
    /**
     * Update grievance status.
     * PUT /api/grievances/{id}/status
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateGrievanceStatus(
        @PathVariable Long id,
        @Valid @RequestBody StatusUpdateRequest request) {
        try {
            grievance updated = grievanceService.updateGrievanceStatus(id, request);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Update grievance priority.
     * PUT /api/grievances/{id}/priority
     */
    @PutMapping("/{id}/priority")
    public ResponseEntity<?> updatePriority(
        @PathVariable Long id,
        @Valid @RequestBody PriorityUpdateRequest request) {
        try {
            grievance updated = grievanceService.updatePriority(id, request);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Reassign grievance to a faculty user.
     * PUT /api/grievances/{id}/assign
     */
    @PutMapping("/{id}/assign")
    public ResponseEntity<?> reassignFaculty(
        @PathVariable Long id,
        @Valid @RequestBody AssignFacultyRequest request) {
        try {
            grievance updated = grievanceService.reassignFaculty(id, request);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Delete a grievance (admin action).
     * DELETE /api/grievances/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGrievance(@PathVariable Long id) {
        try {
            grievanceService.deleteGrievance(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Get status history (audit trail) for a grievance.
     * GET /api/grievances/{id}/history
     */
    @GetMapping("/{id}/history")
    public ResponseEntity<List<status_log>> getStatusHistory(@PathVariable Long id) {
        List<status_log> history = grievanceService.getStatusHistory(id);
        return ResponseEntity.ok(history);
    }
}
