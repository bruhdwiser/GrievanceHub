package com.college.grievancehub.controller;

import com.college.grievancehub.model.Department;
import com.college.grievancehub.model.user;
import com.college.grievancehub.repository.department_repo;
import com.college.grievancehub.repository.user_repo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for department management (ADMIN only).
 * Handles CRUD operations for departments and linking them to head users.
 */
@RestController
@RequestMapping("/api/departments")
@CrossOrigin(origins = "*")
public class DepartmentController {

    @Autowired
    private department_repo departmentRepository;

    @Autowired
    private user_repo userRepository;

    /**
     * Get all departments.
     * GET /api/departments
     */
    @GetMapping
    public ResponseEntity<List<Department>> getAllDepartments() {
        return ResponseEntity.ok(departmentRepository.findAll());
    }

    /**
     * Get a department by ID.
     * GET /api/departments/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getDepartmentById(@PathVariable Long id) {
        return departmentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * Create a new department.
     * POST /api/departments
     *
     * Request body: { "name": "...", "description": "...", "headUserId": 4 }
     */
    @PostMapping
    public ResponseEntity<?> createDepartment(@RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        String description = (String) request.get("description");
        Number headUserIdNum = (Number) request.get("headUserId");

        if (name == null || name.isBlank()) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Department name is required");
            return ResponseEntity.badRequest().body(error);
        }

        // Check uniqueness
        if (departmentRepository.findByName(name).isPresent()) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Department with name '" + name + "' already exists");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        }

        Department dept = new Department();
        dept.setName(name);
        dept.setDescription(description);

        // Optionally link a head user
        if (headUserIdNum != null) {
            Long headUserId = headUserIdNum.longValue();
            user headUser = userRepository.findById(headUserId)
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + headUserId));
            dept.setHeadUser(headUser);
        }

        Department saved = departmentRepository.save(dept);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    /**
     * Update an existing department.
     * PUT /api/departments/{id}
     *
     * Request body: { "name": "...", "description": "...", "headUserId": 4 }
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDepartment(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        Department dept = departmentRepository.findById(id)
                .orElse(null);
        if (dept == null) {
            return ResponseEntity.notFound().build();
        }

        String name = (String) request.get("name");
        String description = (String) request.get("description");
        Number headUserIdNum = (Number) request.get("headUserId");

        if (name != null && !name.isBlank()) {
            dept.setName(name);
        }
        if (description != null) {
            dept.setDescription(description);
        }
        if (headUserIdNum != null) {
            Long headUserId = headUserIdNum.longValue();
            user headUser = userRepository.findById(headUserId)
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + headUserId));
            dept.setHeadUser(headUser);
        }

        Department saved = departmentRepository.save(dept);
        return ResponseEntity.ok(saved);
    }

    /**
     * Delete a department.
     * DELETE /api/departments/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDepartment(@PathVariable Long id) {
        if (!departmentRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        departmentRepository.deleteById(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Department deleted successfully");
        return ResponseEntity.ok(response);
    }
}
