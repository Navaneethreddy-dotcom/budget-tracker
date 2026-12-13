package com.budgettracker.budget_tracker;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/summary")
public class SummaryController {

    private final SettingRepository settingRepository;
    private final ExpenseRepository expenseRepository;

    public SummaryController(SettingRepository settingRepository, ExpenseRepository expenseRepository) {
        this.settingRepository = settingRepository;
        this.expenseRepository = expenseRepository;
    }

    @GetMapping
    public ResponseEntity<Summary> getSummary() {
        Optional<Setting> setting = settingRepository.findById(1);
        if (setting.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        BigDecimal budget = setting.get().getMonthlyBudget();

        LocalDate today = LocalDate.now();
        LocalDateTime start = today.withDayOfMonth(1).atStartOfDay();
        LocalDateTime end = start.plusMonths(1);

        BigDecimal spent = expenseRepository.sumBetween(start, end);
        if (spent == null) {
            spent = BigDecimal.ZERO;
        }

        BigDecimal remaining = budget.subtract(spent);
        int daysLeft = today.lengthOfMonth() - today.getDayOfMonth() + 1;

        BigDecimal dailySafe = BigDecimal.ZERO;
        if (remaining.signum() > 0) {
            dailySafe = remaining.divide(BigDecimal.valueOf(daysLeft), 0, RoundingMode.DOWN);
        }

        return ResponseEntity.ok(new Summary(budget, spent, remaining, daysLeft, dailySafe));
    }
}