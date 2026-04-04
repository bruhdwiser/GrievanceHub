package com.college.grievancehub.service;

import com.college.grievancehub.dto.LoginRequest;
import com.college.grievancehub.dto.LoginResponse;
import com.college.grievancehub.dto.RegisterRequest;
import com.college.grievancehub.dto.RegisterResponse;
import com.college.grievancehub.dto.FacultyDetailsRequest;
import com.college.grievancehub.dto.FacultyContactDTO;
import com.college.grievancehub.dto.FacultyApprovalRequest;
import com.college.grievancehub.model.role;
import com.college.grievancehub.model.user;
import com.college.grievancehub.repository.role_repo;
import com.college.grievancehub.repository.user_repo;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

/**
 * Service for user operations (authentication, user management)
 */
@Service
public class UserService {

    @Autowired
    private user_repo userRepository;

    @Autowired
    private role_repo roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /**
     * Register a new user
     *
     * @param request Registration details
     * @return RegisterResponse with new user details
     * @throws IllegalArgumentException if username or email already exists
     * @throws RuntimeException         if role is not found
     */
    public RegisterResponse registerUser(RegisterRequest request) {
        // Check if username already exists
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already exists");
        }

        // Check if email already exists
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email already exists");
        }

        // Look up role by name (case-insensitive)
        String roleName = request.getRole().toUpperCase().trim();
        role userRole = roleRepository.findByName(roleName)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleName));

        // Create new user entity
        user newUser = new user();
        newUser.setUsername(request.getUsername().trim());
        newUser.setPassword(passwordEncoder.encode(request.getPassword()));
        newUser.setEmail(request.getEmail().trim().toLowerCase());
        newUser.setFullName(request.getFullName().trim());
        newUser.setRole(userRole);

        if ("FACULTY".equalsIgnoreCase(userRole.getName())) {
            newUser.setIsApproved(false);
        } else {
            newUser.setIsApproved(true);
        }

        // Save to database
        user savedUser = userRepository.save(newUser);

        return new RegisterResponse(
                savedUser.getId(),
                savedUser.getUsername(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole().getName(),
                "User registered successfully");
    }

    /**
     * Authenticate user with username and password
     * 
     * @param request Login credentials
     * @return LoginResponse if successful, null if failed
     */
    public LoginResponse authenticateUser(LoginRequest request) {
        Optional<user> userOpt = userRepository.findByUsername(request.getUsername());

        if (userOpt.isEmpty()) {
            return null; // User not found
        }

        user user = userOpt.get();

        // BCrypt password check using Spring Security's PasswordEncoder
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return null; // Invalid password
        }

        // Return user details (token will be set by the controller)
        return new LoginResponse(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().getName(),
                "Login successful",
                null,
                user.getDepartment(),
                user.getIsApproved());
    }

    /**
     * Get user by ID
     * 
     * @param id User ID
     * @return User entity
     */
    public user getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    /**
     * Get user by username
     * 
     * @param username Username
     * @return User entity
     */
    public user getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
    }

    /**
     * Hash a plain text password (useful for creating new users)
     * 
     * @param plainPassword Plain text password
     * @return BCrypt hashed password
     */
    public String hashPassword(String plainPassword) {
        return passwordEncoder.encode(plainPassword);
    }

    /**
     * Get all users
     *
     * @return List of all users
     */
    public List<user> getAllUsers() {
        return userRepository.findAll();
    }

    public void updateFacultyDetails(Long userId, FacultyDetailsRequest request) {
        user user = getUserById(userId);
        if (!"FACULTY".equalsIgnoreCase(user.getRole().getName())) {
            throw new RuntimeException("User is not a faculty member");
        }
        user.setDepartment(request.getDepartment());
        user.setCollegeId(request.getCollegeId());
        user.setPhoneNumber(request.getPhoneNumber());
        userRepository.save(user);
    }

    public void approveFacultyAndAssignCategory(Long userId, FacultyApprovalRequest request) {
        user user = getUserById(userId);
        if (!"FACULTY".equalsIgnoreCase(user.getRole().getName())) {
            throw new RuntimeException("User is not a faculty member");
        }
        user.setIsApproved(request.getIsApproved());
        user.setDepartment(request.getDepartment());
        userRepository.save(user);
    }

    public List<FacultyContactDTO> getFacultyContacts() {
        return userRepository.findAll().stream()
                .filter(u -> "FACULTY".equalsIgnoreCase(u.getRole().getName()) && Boolean.TRUE.equals(u.getIsApproved()))
                .map(u -> new FacultyContactDTO(
                        u.getFullName(),
                        u.getEmail(),
                        u.getDepartment(),
                        u.getPhoneNumber()))
                .collect(Collectors.toList());
    }
}