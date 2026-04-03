package com.college.grievancehub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for updating grievance status
 */
@Data
public class StatusUpdateRequest {
    
    @NotBlank(message = "New status is required")
    private String newStatus; // PENDING, IN_PROGRESS, RESOLVED, CLOSED
    
    @NotNull(message = "Updated by user ID is required")
    private Long updatedBy;
    
    private String remarks; // Optional comments about the status change
}
