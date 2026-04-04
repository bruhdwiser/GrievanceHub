package com.college.grievancehub.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Public facing DTO to expose safe faculty contact 
 * details to students (no passwords or sensitive data).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FacultyContactDTO {
    private String fullName;
    private String email;
    private String department;
    private String phoneNumber;
}
