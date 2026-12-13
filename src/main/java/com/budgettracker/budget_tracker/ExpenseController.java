package com.budgettracker.budget_tracker;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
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
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseRepository expenseRepository;

    public ExpenseController(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    @GetMapping
    public List<Expense> getAllExpenses() {
        return expenseRepository.findAllByOrderBySpentAtDesc();
    }

    @GetMapping("/month")
    public List<Expense> getMonth(@RequestParam int year, @RequestParam int month) {
        if (month < 1 || month > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Month must be 1 to 12");
        }
        LocalDateTime start = LocalDate.of(year, month, 1).atStartOfDay();
        LocalDateTime end = start.plusMonths(1);
        return expenseRepository.findBySpentAtGreaterThanEqualAndSpentAtLessThanOrderBySpentAtDesc(start, end);
    }

    @PostMapping
    public Expense addExpense(@RequestBody Expense expense) {
        checkAmount(expense);
        expense.setId(null);
        if (expense.getSpentAt() == null) {
            expense.setSpentAt(LocalDateTime.now());
        } else {
            checkNotInFuture(expense.getSpentAt());
        }
        return expenseRepository.save(expense);
    }

    @PutMapping("/{id}")
    public Expense updateExpense(@PathVariable Integer id, @RequestBody Expense updated) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found"));
        checkAmount(updated);

        expense.setAmount(updated.getAmount());
        expense.setNote(updated.getNote());
        expense.setCategory(updated.getCategory());
        if (updated.getSpentAt() != null) {
            checkNotInFuture(updated.getSpentAt());
            expense.setSpentAt(updated.getSpentAt());
        }
        return expenseRepository.save(expense);
    }

    @DeleteMapping("/{id}")
    public void deleteExpense(@PathVariable Integer id) {
        expenseRepository.deleteById(id);
    }

    private void checkAmount(Expense expense) {
        if (expense.getAmount() == null || expense.getAmount().signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Amount must be more than 0");
        }
    }

    private void checkNotInFuture(LocalDateTime when) {
        if (when.isAfter(LocalDateTime.now().plusMinutes(5))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date cannot be in the future");
        }
    }
}