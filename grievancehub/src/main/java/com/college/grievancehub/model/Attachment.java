package com.college.grievancehub.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "attachments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Attachment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grievance_id", nullable = false)
    private grievance grievance;

    /** Stored filename on disk (UUID-based to avoid collisions) */
    @Column(name = "file_name", nullable = false)
    private String fileName;

    /** Original filename as uploaded by the user */
    @Column(name = "original_file_name", nullable = false)
    private String originalFileName;

    /** MIME type (e.g., application/pdf, image/png) */
    @Column(name = "content_type", length = 100)
    private String contentType;

    /** File size in bytes */
    @Column(name = "file_size")
    private Long fileSize;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
