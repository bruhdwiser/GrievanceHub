package com.college.grievancehub.controller;

import com.college.grievancehub.model.categories;
import com.college.grievancehub.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for category operations
 */
@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*")
public class CategoryController {
    
    @Autowired
    private CategoryService categoryService;
    
    /**
     * Get all categories
     * GET /api/categories
     * @return List of all categories
     */
    @GetMapping
    public ResponseEntity<List<categories>> getAllCategories() {
        List<categories> categoryList = categoryService.getAllCategories();
        return ResponseEntity.ok(categoryList);
    }
    
    /**
     * Get category by ID
     * GET /api/categories/{id}
     * @param id Category ID
     * @return Category details
     */
    @GetMapping("/{id}")
    public ResponseEntity<categories> getCategoryById(@PathVariable Long id) {
        categories category = categoryService.getCategoryById(id);
        return ResponseEntity.ok(category);
    }
}
