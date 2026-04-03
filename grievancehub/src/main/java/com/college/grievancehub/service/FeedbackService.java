package com.college.grievancehub.service;

import com.college.grievancehub.dto.FeedbackRequest;
import com.college.grievancehub.model.feedback;
import com.college.grievancehub.model.grievance;
import com.college.grievancehub.model.user;
import com.college.grievancehub.repository.feedback_repo;
import com.college.grievancehub.repository.grieve_repo;
import com.college.grievancehub.repository.user_repo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service for feedback operations
 */
@Service
public class FeedbackService {
    
    @Autowired
    private feedback_repo feedbackRepository;
    
    @Autowired
    private grieve_repo grievanceRepository;
    
    @Autowired
    private user_repo userRepository;
    
    /**
     * Submit feedback for a resolved grievance
     * @param request Feedback details
     * @return Created feedback
     */
    @Transactional
    public feedback submitFeedback(FeedbackRequest request) {
        // Fetch related entities
        grievance g = grievanceRepository.findById(request.getGrievanceId())
            .orElseThrow(() -> new RuntimeException("Grievance not found with id: " + request.getGrievanceId()));
        
        user u = userRepository.findById(request.getUserId())
            .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUserId()));
        
        // Create feedback
        feedback fb = new feedback();
        fb.setGrievance(g);
        fb.setUser(u);
        fb.setRating(request.getRating());
        fb.setComment(request.getComment());
        fb.setIsSatisfied(request.getIsSatisfied());
        
        // Mark grievance as CLOSED after feedback
        g.setStatus("CLOSED");
        grievanceRepository.save(g);
        
        return feedbackRepository.save(fb);
    }
}
