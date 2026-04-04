package com.college.grievancehub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for updating grievance priority.
 */
@Data
public class PriorityUpdateRequest {

    @NotBlank(message = "Priority is required")
    private String priority; // LOW, MEDIUM, HIGH

    @NotNull(message = "Updated by user ID is required")
    private Long updatedBy;

    private String remarks;
}
