package com.budgettracker.budget_tracker;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/charts")
public class ChartController {

    private final ExpenseRepository expenseRepository;

    public ChartController(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    @GetMapping("/categories")
    public List<CategoryTotal> getCategoryTotals(
            @RequestParam(defaultValue = "1") int months,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        checkMonths(months);
        LocalDate anchor = anchorMonth(year, month);
        LocalDateTime start = anchor.minusMonths(months - 1).atStartOfDay();
        LocalDateTime end = anchor.plusMonths(1).atStartOfDay();
        return expenseRepository.totalsByCategory(start, end);
    }

    @GetMapping("/monthly")
    public List<MonthTotal> getMonthlyTotals(
            @RequestParam(defaultValue = "6") int months,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        checkMonths(months);
        LocalDate anchor = anchorMonth(year, month);
        List<MonthTotal> result = new ArrayList<>();

        for (int i = months - 1; i >= 0; i--) {
            LocalDate first = anchor.minusMonths(i);
            BigDecimal sum = expenseRepository.sumBetween(
                    first.atStartOfDay(), first.plusMonths(1).atStartOfDay());
            if (sum == null) {
                sum = BigDecimal.ZERO;
            }
            result.add(new MonthTotal(first.getYear(), first.getMonthValue(), sum));
        }
        return result;
    }

    private LocalDate anchorMonth(Integer year, Integer month) {
        if (year == null || month == null) {
            return LocalDate.now().withDayOfMonth(1);
        }
        if (month < 1 || month > 12 || year < 2000 || year > 2100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid year or month");
        }
        return LocalDate.of(year, month, 1);
    }

    private void checkMonths(int months) {
        if (months < 1 || months > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "months must be 1 to 12");
        }
    }
}
