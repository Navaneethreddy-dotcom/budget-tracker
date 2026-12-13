package com.budgettracker.budget_tracker;

import java.math.BigDecimal;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/budget")
public class BudgetController {

    private final SettingRepository settingRepository;

    public BudgetController(SettingRepository settingRepository) {
        this.settingRepository = settingRepository;
    }

    @GetMapping
    public ResponseEntity<Setting> getBudget() {
        Optional<Setting> setting = settingRepository.findById(1);
        if (setting.isPresent()) {
            return ResponseEntity.ok(setting.get());
        }
        return ResponseEntity.noContent().build();
    }

    @PutMapping
    public Setting saveBudget(@RequestBody Setting body) {
        BigDecimal budget = body.getMonthlyBudget();
        if (budget == null || budget.signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Budget must be more than 0");
        }
        Setting setting = new Setting();
        setting.setId(1);
        setting.setMonthlyBudget(budget);
        return settingRepository.save(setting);
    }
}