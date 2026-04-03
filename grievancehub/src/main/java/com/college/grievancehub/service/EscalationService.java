package com.college.grievancehub.service;

import com.college.grievancehub.model.grievance;
import com.college.grievancehub.model.status_log;
import com.college.grievancehub.repository.grieve_repo;
import com.college.grievancehub.repository.status_log_repo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Scheduled service that checks for SLA breaches and auto-escalates grievances.
 *
 * Runs every hour. For each overdue grievance (PENDING or IN_PROGRESS past dueDate):
 *   1. Bumps priority one level up (LOW → MEDIUM → HIGH)
 *   2. Marks as escalated
 *   3. Recalculates a new SLA deadline based on the new priority
 *   4. Creates an audit log entry explaining the auto-escalation
 */
@Service
public class EscalationService {

    private static final Logger logger = LoggerFactory.getLogger(EscalationService.class);

    @Autowired
    private grieve_repo grievanceRepository;

    @Autowired
    private status_log_repo statusLogRepository;

    @Autowired
    private RoutingService routingService;

    /**
     * Scheduled task — runs every hour (3,600,000 ms).
     * Finds all PENDING or IN_PROGRESS grievances past their SLA deadline
     * and auto-escalates them.
     */
    @Scheduled(fixedRate = 3600000)
    @Transactional
    public void checkAndEscalate() {
        LocalDateTime now = LocalDateTime.now();

        List<grievance> overdueGrievances = grievanceRepository
                .findByStatusInAndDueDateBefore(
                        List.of("PENDING", "IN_PROGRESS"),
                        now
                );

        if (overdueGrievances.isEmpty()) {
            return;
        }

        logger.info("SLA Escalation: Found {} overdue grievances", overdueGrievances.size());

        for (grievance g : overdueGrievances) {
            escalateGrievance(g);
        }
    }

    /**
     * Escalate a single overdue grievance.
     */
    private void escalateGrievance(grievance g) {
        String oldPriority = g.getPriority();
        String newPriority = routingService.escalatePriority(oldPriority);

        // If already at max priority and already escalated, skip
        if (oldPriority.equals(newPriority) && Boolean.TRUE.equals(g.getIsEscalated())) {
            return;
        }

        // Bump priority
        g.setPriority(newPriority);
        g.setIsEscalated(true);

        // Set a new SLA deadline from now based on new priority
        g.setDueDate(routingService.calculateDueDate(newPriority));

        grievanceRepository.save(g);

        // Create audit log entry
        status_log log = new status_log();
        log.setGrievance(g);
        log.setOldStatus(g.getStatus());
        log.setNewStatus(g.getStatus()); // Status doesn't change, priority does
        // Use assignedTo as the updater, otherwise the original user
        log.setUpdatedBy(g.getAssignedTo() != null ? g.getAssignedTo() : g.getUser());
        log.setRemarks(String.format(
                "AUTO-ESCALATED: SLA breached. Priority changed from %s to %s. New deadline: %s",
                oldPriority, newPriority, g.getDueDate()
        ));
        statusLogRepository.save(log);

        logger.warn("Grievance #{} '{}' auto-escalated: {} → {} (SLA breached)",
                g.getId(), g.getTitle(), oldPriority, newPriority);
    }
}
