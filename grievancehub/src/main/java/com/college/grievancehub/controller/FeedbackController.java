package com.college.grievancehub.controller;

import com.college.grievancehub.dto.FeedbackRequest;
import com.college.grievancehub.model.feedback;
import com.college.grievancehub.service.FeedbackService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for feedback operations
 */
@RestController
@RequestMapping("/api/feedback")
@CrossOrigin(origins = "*")
public class FeedbackController {
    
    @Autowired
    private FeedbackService feedbackService;
    
    /**
     * Submit feedback for a grievance
     * POST /api/feedback
     * @param request Feedback details
     * @return Created feedback
     */
    @PostMapping
    public ResponseEntity<feedback> submitFeedback(@Valid @RequestBody FeedbackRequest request) {
        feedback fb = feedbackService.submitFeedback(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(fb);
    }
}
