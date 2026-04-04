package com.college.grievancehub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * DTO for creating a new grievance.
 * Priority is auto-assigned by the system (category + keyword detection).
 * userId is optional — null for anonymous submissions.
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
    
    /** Null for anonymous submissions */
    private Long userId;
    
    /** Whether this is an anonymous submission */
    private Boolean isAnonymous = false;

        /** Optional user-provided priority (LOW, MEDIUM, HIGH) */
        private String priority;
}
