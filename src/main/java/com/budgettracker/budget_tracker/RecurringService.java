package com.budgettracker.budget_tracker;

import java.time.LocalDate;
import java.time.YearMonth;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RecurringService {

    private final RecurringRepository recurringRepository;
    private final ExpenseRepository expenseRepository;

    public RecurringService(RecurringRepository recurringRepository, ExpenseRepository expenseRepository) {
        this.recurringRepository = recurringRepository;
        this.expenseRepository = expenseRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void onStartup() {
        generateDue();
    }

    @Scheduled(cron = "0 5 0 * * *")
    @Transactional
    public void runDaily() {
        generateDue();
    }

    @Transactional
    public int generateDue() {
        LocalDate today = LocalDate.now();
        int created = 0;

        for (RecurringExpense rule : recurringRepository.findByActiveTrue()) {
            LocalDate next = nextDue(rule);

            while (!next.isAfter(today)) {
                Expense expense = new Expense();
                expense.setAmount(rule.getAmount());
                expense.setNote(rule.getNote());
                expense.setCategory(rule.getCategory());
                expense.setSpentAt(next.atTime(9, 0));
                expenseRepository.save(expense);

                rule.setLastGenerated(next);
                created++;
                next = nextDue(rule);
            }
            recurringRepository.save(rule);
        }
        return created;
    }

    public void markCaughtUp(RecurringExpense rule) {
        LocalDate today = LocalDate.now();
        if (rule.getStartDate().isAfter(today)) {
            return;
        }

        YearMonth month = YearMonth.from(today);
        LocalDate due = month.atDay(Math.min(rule.getDayOfMonth(), month.lengthOfMonth()));
        if (due.isAfter(today)) {
            month = month.minusMonths(1);
            due = month.atDay(Math.min(rule.getDayOfMonth(), month.lengthOfMonth()));
        }

        if (rule.getLastGenerated() == null || rule.getLastGenerated().isBefore(due)) {
            rule.setLastGenerated(due);
        }
    }

    private LocalDate nextDue(RecurringExpense rule) {
        if (rule.getLastGenerated() == null) {
            return rule.getStartDate();
        }
        YearMonth nextMonth = YearMonth.from(rule.getLastGenerated()).plusMonths(1);
        return nextMonth.atDay(Math.min(rule.getDayOfMonth(), nextMonth.lengthOfMonth()));
    }
}
