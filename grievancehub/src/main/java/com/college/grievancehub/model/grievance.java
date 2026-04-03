package com.college.grievancehub.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "grievances")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class grievance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private categories category;

    /**
     * Nullable for anonymous grievances.
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = true)
    private user user;

    @Column(length = 20)
    private String status = "PENDING";

    @Column(length = 20)
    private String priority = "MEDIUM";

    /**
     * Unique tracking token (e.g., GH-2026-00042).
     * Used for anonymous grievance tracking without login.
     */
    @Column(name = "tracking_token", unique = true, length = 30)
    private String trackingToken;

    /**
     * Whether this grievance was submitted anonymously.
     */
    @Column(name = "is_anonymous")
    private Boolean isAnonymous = false;

    /**
     * Auto-assigned department based on category routing rules.
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    private Department department;

    /**
     * Faculty/admin user this grievance is auto-assigned to
     * (the department head at time of submission).
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "assigned_to")
    private user assignedTo;

    /**
     * SLA deadline — grievance must be addressed by this date.
     * Auto-calculated based on priority at creation time.
     */
    @Column(name = "due_date")
    private LocalDateTime dueDate;

    /**
     * Whether this grievance has been auto-escalated due to SLA breach.
     */
    @Column(name = "is_escalated")
    private Boolean isEscalated = false;

    @OneToMany(mappedBy = "grievance", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Attachment> attachments = new ArrayList<>();

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}