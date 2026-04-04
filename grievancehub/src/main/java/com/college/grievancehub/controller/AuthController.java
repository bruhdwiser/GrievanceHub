package com.college.grievancehub.controller;

import com.college.grievancehub.dto.LoginRequest;
import com.college.grievancehub.dto.LoginResponse;
import com.college.grievancehub.dto.RegisterRequest;
import com.college.grievancehub.dto.RegisterResponse;
import com.college.grievancehub.dto.FacultyDetailsRequest;
import com.college.grievancehub.dto.FacultyApprovalRequest;
import com.college.grievancehub.dto.FacultyContactDTO;
import com.college.grievancehub.security.JwtUtil;
import com.college.grievancehub.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for authentication (login, logout, registration).
 * Login now returns a JWT token for subsequent authenticated requests.
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    /**
     * Constructor injection
     */
    public AuthController(UserService userService, JwtUtil jwtUtil) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    /**
     * Register a new user
     * POST /api/auth/register
     *
     * @param request Registration details (username, password, email, fullName, role)
     * @return RegisterResponse with new user details or error message
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            RegisterResponse response = userService.registerUser(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            // Duplicate username or email
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        } catch (RuntimeException e) {
            // Invalid role or other errors
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    /**
     * Login endpoint — authenticates user and returns JWT token.
     * POST /api/auth/login
     *
     * @param request Login credentials (username, password)
     * @return LoginResponse with user details + JWT token, or error message
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = userService.authenticateUser(request);

        if (response == null) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid username or password");
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(error);
        }

        // Generate JWT token and attach to response
        String token = jwtUtil.generateToken(
                response.getUsername(),
                response.getRole(),
                response.getId()
        );
        response.setToken(token);

        return ResponseEntity.ok(response);
    }

    /**
     * Logout endpoint.
     * POST /api/auth/logout
     *
     * Since JWT is stateless, logout is handled client-side by
     * discarding the token. This endpoint is kept for API consistency.
     *
     * @return Success message
     */
    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        Map<String, String> response = new HashMap<>();
        response.put("message", "Logged out successfully. Please discard your token.");
        return ResponseEntity.ok(response);
    }

    /**
     * Get all users (ADMIN only — protected by SecurityConfig).
     * GET /api/auth/users
     *
     * @return List of all users
     */
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<?> users = userService.getAllUsers();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get all approved faculties (Accessible to users who are authenticated).
     * GET /api/auth/faculties
     *
     * @return List of FacultyContactDTO
     */
    @GetMapping("/faculties")
    public ResponseEntity<?> getFacultyContacts() {
        try {
            List<FacultyContactDTO> faculties = userService.getFacultyContacts();
            return ResponseEntity.ok(faculties);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * POST /api/auth/{userId}/faculty-details
     * Save the faculty setup details
     */
    @PutMapping("/{userId}/faculty-details")
    public ResponseEntity<?> updateFacultyDetails(@PathVariable Long userId, @Valid @RequestBody FacultyDetailsRequest request) {
        try {
            userService.updateFacultyDetails(userId, request);
            return ResponseEntity.ok(Map.of("message", "Faculty details updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * PUT /api/auth/faculty/{userId}/approve
     * Administrator approves faculty and assigns a department check
     */
    @PutMapping("/faculty/{userId}/approve")
    public ResponseEntity<?> approveFaculty(@PathVariable Long userId, @Valid @RequestBody FacultyApprovalRequest request) {
        try {
            userService.approveFacultyAndAssignCategory(userId, request);
            return ResponseEntity.ok(Map.of("message", "Faculty approved successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Handle validation errors from @Valid annotations.
     * Returns a structured JSON map of field -> error message.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, Object> response = new HashMap<>();
        Map<String, String> fieldErrors = new HashMap<>();

        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }

        response.put("error", "Validation failed");
        response.put("fields", fieldErrors);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }
}
