package com.college.grievancehub.controller;

import com.college.grievancehub.dto.GrievanceRequest;
import com.college.grievancehub.dto.GrievanceResponse;
import com.college.grievancehub.dto.StatusUpdateRequest;
import com.college.grievancehub.model.grievance;
import com.college.grievancehub.service.GrievanceService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for grievance operations (CRUD, status updates)
 */
@RestController
@RequestMapping("/api/grievances")
@CrossOrigin(origins = "*")
public class GrievanceController {
    
    @Autowired
    private GrievanceService grievanceService;
    
    /**
     * Create a new grievance
     * POST /api/grievances
     * @param request Grievance details
     * @return Created grievance
     */
    @PostMapping
    public ResponseEntity<grievance> createGrievance(@Valid @RequestBody GrievanceRequest request) {
        grievance g = grievanceService.createGrievance(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(g);
    }
    
    /**
     * Get all grievances
     * GET /api/grievances
     * @return List of all grievances with full details
     */
    @GetMapping
    public ResponseEntity<List<GrievanceResponse>> getAllGrievances() {
        List<GrievanceResponse> grievances = grievanceService.getAllGrievances();
        return ResponseEntity.ok(grievances);
    }
    
    /**
     * Get grievance by ID
     * GET /api/grievances/{id}
     * @param id Grievance ID
     * @return Grievance details
     */
    @GetMapping("/{id}")
    public ResponseEntity<GrievanceResponse> getGrievanceById(@PathVariable Long id) {
        GrievanceResponse g = grievanceService.getGrievanceById(id);
        return ResponseEntity.ok(g);
    }
    
    /**
     * Get grievances by user ID
     * GET /api/grievances/user/{userId}
     * @param userId User ID
     * @return List of user's grievances
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<GrievanceResponse>> getGrievancesByUserId(@PathVariable Long userId) {
        List<GrievanceResponse> grievances = grievanceService.getGrievancesByUserId(userId);
        return ResponseEntity.ok(grievances);
    }
    
    /**
     * Get grievances by status
     * GET /api/grievances/status/{status}
     * @param status Status to filter by (PENDING, IN_PROGRESS, RESOLVED, CLOSED)
     * @return List of grievances with that status
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<GrievanceResponse>> getGrievancesByStatus(@PathVariable String status) {
        List<GrievanceResponse> grievances = grievanceService.getGrievancesByStatus(status);
        return ResponseEntity.ok(grievances);
    }
    
    /**
     * Update grievance status
     * PUT /api/grievances/{id}/status
     * @param id Grievance ID
     * @param request Status update details
     * @return Updated grievance
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<grievance> updateGrievanceStatus(
        @PathVariable Long id,
        @Valid @RequestBody StatusUpdateRequest request) {
        grievance updated = grievanceService.updateGrievanceStatus(id, request);
        return ResponseEntity.ok(updated);
    }
}
