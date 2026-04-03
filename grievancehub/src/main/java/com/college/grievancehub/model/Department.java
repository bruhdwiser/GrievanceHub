package com.college.grievancehub.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "departments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Department {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 100)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    /**
     * The faculty/admin user who heads this department.
     * Grievances routed to this department get assigned to this user.
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "head_user_id")
    private user headUser;
}
