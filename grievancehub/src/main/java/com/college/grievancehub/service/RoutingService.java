package com.college.grievancehub.service;

import com.college.grievancehub.model.Department;
import com.college.grievancehub.model.categories;
import com.college.grievancehub.model.grievance;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

/**
 * Service for auto-routing grievances and auto-assigning priority.
 *
 * Priority is determined by:
 *   1. Category's default priority (base level)
 *   2. Keyword detection in title/description (can bump priority up)
 *
 * Routing is determined by:
 *   Category → Department → Department Head (assignee)
 *
 * SLA deadline is set based on final priority:
 *   HIGH = 1 day, MEDIUM = 3 days, LOW = 7 days
 */
@Service
public class RoutingService {

    private static final Logger logger = LoggerFactory.getLogger(RoutingService.class);

    @Value("${grievance.sla.high:1}")
    private int slaHighDays;

    @Value("${grievance.sla.medium:3}")
    private int slaMediumDays;

    @Value("${grievance.sla.low:7}")
    private int slaLowDays;

    // Keywords that indicate HIGH priority
    private static final Set<String> HIGH_KEYWORDS = Set.of(
        "urgent", "emergency", "immediately", "safety", "threat",
        "assault", "dangerous", "harassment", "abuse", "violence",
        "fire", "flood", "accident", "injury", "medical",
        "critical", "life-threatening", "death", "suicide"
    );

    // Keywords that indicate at least MEDIUM priority
    private static final Set<String> MEDIUM_KEYWORDS = Set.of(
        "broken", "not working", "delay", "problem", "issue",
        "complaint", "failing", "error", "malfunction", "leak",
        "damaged", "missing", "overdue", "unfair", "wrong"
    );

    /**
     * Auto-assign priority based on category default + keyword detection.
     *
     * @param g the grievance (must have title, description, and category set)
     * @return the determined priority (LOW, MEDIUM, HIGH)
     */
    public String determinePriority(grievance g) {
        categories category = g.getCategory();
        String basePriority = (category.getDefaultPriority() != null)
                ? category.getDefaultPriority().toUpperCase()
                : "LOW";

        String text = (g.getTitle() + " " + g.getDescription()).toLowerCase();

        // Check for HIGH keywords first
        for (String keyword : HIGH_KEYWORDS) {
            if (text.contains(keyword)) {
                logger.info("HIGH keyword '{}' detected in grievance '{}' — priority set to HIGH",
                        keyword, g.getTitle());
                return "HIGH";
            }
        }

        // Check for MEDIUM keywords — only bump if base is lower
        if ("LOW".equals(basePriority)) {
            for (String keyword : MEDIUM_KEYWORDS) {
                if (text.contains(keyword)) {
                    logger.info("MEDIUM keyword '{}' detected in grievance '{}' — priority bumped to MEDIUM",
                            keyword, g.getTitle());
                    return "MEDIUM";
                }
            }
        }

        return basePriority;
    }

    /**
     * Auto-route a grievance to the correct department and assignee.
     * Sets department, assignedTo, dueDate, and priority on the grievance.
     *
     * @param g the grievance (must have category set)
     */
    public void routeGrievance(grievance g) {
        routeGrievance(g, false);
    }

    /**
     * Auto-route a grievance, optionally preserving an already-set priority.
     *
     * @param g the grievance (must have category set)
     * @param preservePriority when true, uses g.getPriority() if set
     */
    public void routeGrievance(grievance g, boolean preservePriority) {
        // 1. Determine priority unless explicitly preserved
        String priority;
        if (preservePriority && g.getPriority() != null && !g.getPriority().isBlank()) {
            priority = g.getPriority().toUpperCase();
            g.setPriority(priority);
        } else {
            priority = determinePriority(g);
            g.setPriority(priority);
        }

        // 2. Route to department based on category
        categories category = g.getCategory();
        if (category.getDepartment() != null) {
            Department dept = category.getDepartment();
            g.setDepartment(dept);

            // Assign to department head
            if (dept.getHeadUser() != null) {
                g.setAssignedTo(dept.getHeadUser());
                logger.info("Grievance '{}' auto-assigned to {} ({})",
                        g.getTitle(), dept.getHeadUser().getFullName(), dept.getName());
            }
        }

        // 3. Set SLA deadline based on priority
        g.setDueDate(calculateDueDate(priority));

        logger.info("Grievance '{}' routed: priority={}, department={}, dueDate={}",
                g.getTitle(), priority,
                g.getDepartment() != null ? g.getDepartment().getName() : "NONE",
                g.getDueDate());
    }

    /**
     * Calculate SLA due date based on priority.
     */
    public LocalDateTime calculateDueDate(String priority) {
        return switch (priority.toUpperCase()) {
            case "HIGH" -> LocalDateTime.now().plusDays(slaHighDays);
            case "MEDIUM" -> LocalDateTime.now().plusDays(slaMediumDays);
            default -> LocalDateTime.now().plusDays(slaLowDays);
        };
    }

    /**
     * Bump priority one level up (for escalation).
     * LOW → MEDIUM, MEDIUM → HIGH, HIGH stays HIGH.
     */
    public String escalatePriority(String currentPriority) {
        return switch (currentPriority.toUpperCase()) {
            case "LOW" -> "MEDIUM";
            case "MEDIUM" -> "HIGH";
            default -> "HIGH";
        };
    }
}
