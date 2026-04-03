package com.college.grievancehub.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

/**
 * DTO for grievance response with full details including
 * routing, escalation, and attachment info.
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

    // ── New fields ──

    /** Unique tracking token (e.g., GH-2026-00042) */
    private String trackingToken;

    /** Whether submitted anonymously */
    private Boolean isAnonymous;

    /** Auto-assigned department name */
    private String departmentName;

    /** Name of the faculty/admin this grievance is assigned to */
    private String assignedToName;

    /** SLA deadline */
    private LocalDateTime dueDate;

    /** Whether auto-escalated due to SLA breach */
    private Boolean isEscalated;

    /** Number of file attachments */
    private int attachmentCount;
}
