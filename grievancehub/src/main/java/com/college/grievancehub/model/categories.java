package com.college.grievancehub.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class categories {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 50)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    /**
     * The department this category routes grievances to.
     * When a grievance is submitted with this category,
     * it is auto-assigned to this department's head.
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    private Department department;

    /**
     * Default priority for grievances in this category.
     * Can be overridden by keyword detection.
     * Values: LOW, MEDIUM, HIGH
     */
    @Column(name = "default_priority", length = 20)
    private String defaultPriority = "LOW";
}