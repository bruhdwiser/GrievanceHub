package com.college.grievancehub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * DTO for creating a new grievance
 */
@Data
public class GrievanceRequest {
    
    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 200, message = "Title must be between 5 and 200 characters")
    private String title;
    
    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 1000, message = "Description must be between 10 and 1000 characters")
    private String description;
    
    @NotNull(message = "Category is required")
    private Long categoryId;
    
    @NotNull(message = "User ID is required")
    private Long userId;
    
    private String priority; // LOW, MEDIUM, HIGH (optional, defaults to MEDIUM)
}
