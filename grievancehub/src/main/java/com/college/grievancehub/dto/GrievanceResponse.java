package com.college.grievancehub.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

/**
 * DTO for grievance response with full details
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class GrievanceResponse {
    private Long id;
    private String title;
    private String description;
    private String categoryName;
    private String userName;
    private String userEmail;
    private String status;
    private String priority;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
