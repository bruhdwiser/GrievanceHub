package com.college.grievancehub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FacultyApprovalRequest {
    @NotNull(message = "isApproved is required")
    private Boolean isApproved;
    
    @NotBlank(message = "Department/Category is required for approval")
    private String department;
}
