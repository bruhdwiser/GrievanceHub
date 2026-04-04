package com.college.grievancehub.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for reassigning grievance to a faculty user.
 */
@Data
public class AssignFacultyRequest {

    @NotNull(message = "Faculty user ID is required")
    private Long facultyUserId;

    @NotNull(message = "Updated by user ID is required")
    private Long updatedBy;

    private String remarks;
}
