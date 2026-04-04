package com.college.grievancehub.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for login response
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginResponse {
    private Long id;
    private String username;
    private String fullName;
    private String email;
    private String role;
    private String message;
    private String token;
    private String department;
    private Boolean isApproved;
}
