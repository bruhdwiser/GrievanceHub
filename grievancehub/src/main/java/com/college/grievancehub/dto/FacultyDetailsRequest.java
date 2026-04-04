package com.college.grievancehub.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FacultyDetailsRequest {
    @NotBlank(message = "Department is required")
    private String department;

    @NotBlank(message = "College ID is required")
    private String collegeId;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;
}
