package com.college.grievancehub.service;

import com.college.grievancehub.model.categories;
import com.college.grievancehub.repository.category_repo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CategoryService {

    @Autowired
    private category_repo categoryRepository;

    /**
     * Get all categories
     * 
     * @return List of all categories
     */
    public List<categories> getAllCategories() {
        return categoryRepository.findAll();
    }

    /**
     * Get category by ID
     * 
     * @param id Category ID
     * @return Category entity
     */
    public categories getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
    }
}
