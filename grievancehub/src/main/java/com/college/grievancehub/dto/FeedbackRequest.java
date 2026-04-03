package com.college.grievancehub.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for submitting feedback on a resolved grievance
 */
@Data
public class FeedbackRequest {
    
    @NotNull(message = "Grievance ID is required")
    private Long grievanceId;
    
    @NotNull(message = "User ID is required")
    private Long userId;
    
    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer rating;
    
    private String comment; // Optional feedback comment
    
    private Boolean isSatisfied; // True if satisfied with resolution
}
