package com.college.grievancehub.controller;

import com.college.grievancehub.model.Attachment;
import com.college.grievancehub.model.grievance;
import com.college.grievancehub.repository.attachment_repo;
import com.college.grievancehub.repository.grieve_repo;
import com.college.grievancehub.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for file attachment operations.
 * Supports uploading multiple files per grievance and downloading by ID.
 */
@RestController
@RequestMapping("/api/attachments")
@CrossOrigin(origins = "*")
public class AttachmentController {

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private attachment_repo attachmentRepository;

    @Autowired
    private grieve_repo grievanceRepository;

    /**
     * Upload one or more files for a grievance.
     * POST /api/attachments/upload/{grievanceId}
     *
     * @param grievanceId ID of the grievance to attach files to
     * @param files       One or more files to upload
     * @return List of created attachment records
     */
    @PostMapping("/upload/{grievanceId}")
    public ResponseEntity<?> uploadFiles(
            @PathVariable Long grievanceId,
            @RequestParam("files") MultipartFile[] files) {

        grievance g = grievanceRepository.findById(grievanceId)
                .orElse(null);  
        if (g == null) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Grievance not found with id: " + grievanceId);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        if (files.length == 0) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "No files provided");
            return ResponseEntity.badRequest().body(error);
        }

        // Limit: max 5 files per grievance
        int existingCount = attachmentRepository.countByGrievanceId(grievanceId);
        if (existingCount + files.length > 5) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Maximum 5 attachments per grievance. Currently has " + existingCount);
            return ResponseEntity.badRequest().body(error);
        }

        List<Map<String, Object>> uploadedFiles = new ArrayList<>();

        for (MultipartFile file : files) {
            // Validate file type (only PDF, images, and common doc types)
            String contentType = file.getContentType();
            if (contentType == null || !(
                    contentType.startsWith("image/") ||
                    contentType.equals("application/pdf") ||
                    contentType.equals("application/msword") ||
                    contentType.equals("application/vnd.openxmlformats-officedocument.wordprocessingml.document"))) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Invalid file type: " + contentType + ". Allowed: images, PDF, DOC/DOCX");
                return ResponseEntity.badRequest().body(error);
            }

            String storedFileName = fileStorageService.storeFile(file);

            Attachment attachment = new Attachment();
            attachment.setGrievance(g);
            attachment.setFileName(storedFileName);
            attachment.setOriginalFileName(file.getOriginalFilename());
            attachment.setContentType(contentType);
            attachment.setFileSize(file.getSize());

            Attachment saved = attachmentRepository.save(attachment);

            Map<String, Object> fileInfo = new HashMap<>();
            fileInfo.put("id", saved.getId());
            fileInfo.put("originalFileName", saved.getOriginalFileName());
            fileInfo.put("contentType", saved.getContentType());
            fileInfo.put("fileSize", saved.getFileSize());
            uploadedFiles.add(fileInfo);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(uploadedFiles);
    }

    /**
     * Download an attachment by its ID.
     * GET /api/attachments/download/{id}
     */
    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long id) {
        Attachment attachment = attachmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attachment not found with id: " + id));

        Resource resource = fileStorageService.loadFile(attachment.getFileName());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        attachment.getContentType() != null ? attachment.getContentType() : "application/octet-stream"))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + attachment.getOriginalFileName() + "\"")
                .body(resource);
    }

    /**
     * List all attachments for a grievance.
     * GET /api/attachments/grievance/{grievanceId}
     */
    @GetMapping("/grievance/{grievanceId}")
    public ResponseEntity<List<Map<String, Object>>> getAttachmentsByGrievance(@PathVariable Long grievanceId) {
        List<Attachment> attachments = attachmentRepository.findByGrievanceId(grievanceId);

        List<Map<String, Object>> result = new ArrayList<>();
        for (Attachment a : attachments) {
            Map<String, Object> info = new HashMap<>();
            info.put("id", a.getId());
            info.put("originalFileName", a.getOriginalFileName());
            info.put("contentType", a.getContentType());
            info.put("fileSize", a.getFileSize());
            info.put("createdAt", a.getCreatedAt());
            info.put("downloadUrl", "/api/attachments/download/" + a.getId());
            result.add(info);
        }

        return ResponseEntity.ok(result);
    }
}
