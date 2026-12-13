package com.budgettracker.budget_tracker;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final ExpenseRepository expenseRepository;
    private final RecurringRepository recurringRepository;

    public CategoryController(CategoryRepository categoryRepository, ExpenseRepository expenseRepository,
            RecurringRepository recurringRepository) {
        this.categoryRepository = categoryRepository;
        this.expenseRepository = expenseRepository;
        this.recurringRepository = recurringRepository;
    }

    @GetMapping
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @GetMapping("/{id}")
    public Category getCategory(@PathVariable Integer id) {
        return findOrThrow(id);
    }

    @GetMapping("/{id}/usage")
    public Map<String, Long> getUsage(@PathVariable Integer id) {
        findOrThrow(id);
        long count = expenseRepository.countByCategoryId(id) + recurringRepository.countByCategoryId(id);
        return Map.of("count", count);
    }

    @PostMapping
    public Category addCategory(@RequestBody Category category) {
        String name = cleanName(category.getName());
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That name already exists");
        }

        category.setId(null);
        category.setName(name);
        if (category.getIcon() == null) {
            category.setIcon("tag");
        }
        if (category.getColor() == null) {
            category.setColor("#2b2118");
        }
        return categoryRepository.save(category);
    }

    @PutMapping("/{id}")
    public Category updateCategory(@PathVariable Integer id, @RequestBody Category body) {
        Category existing = findOrThrow(id);
        String name = cleanName(body.getName());
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That name already exists");
        }

        existing.setName(name);
        if (body.getIcon() != null) {
            existing.setIcon(body.getIcon());
        }
        if (body.getColor() != null) {
            existing.setColor(body.getColor());
        }
        return categoryRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void deleteCategory(@PathVariable Integer id, @RequestParam(required = false) Integer moveTo) {
        Category category = findOrThrow(id);

        if (categoryRepository.count() <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Keep at least one button");
        }

        long used = expenseRepository.countByCategoryId(id) + recurringRepository.countByCategoryId(id);
        if (used > 0) {
            if (moveTo == null || moveTo.equals(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Choose another button to move them to");
            }
            Category destination = findOrThrow(moveTo);
            expenseRepository.moveCategory(category, destination);
            recurringRepository.moveCategory(category, destination);
        }

        categoryRepository.delete(category);
    }

    private Category findOrThrow(Integer id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Button not found"));
    }

    private String cleanName(String name) {
        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name is required");
        }
        String trimmed = name.trim();
        if (trimmed.length() > 50) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name is too long");
        }
        return trimmed;
    }
}