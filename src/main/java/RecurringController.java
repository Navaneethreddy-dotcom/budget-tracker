package com.budgettracker.budget_tracker;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/recurring")
public class RecurringController {

    private final RecurringRepository recurringRepository;
    private final RecurringService recurringService;

    public RecurringController(RecurringRepository recurringRepository, RecurringService recurringService) {
        this.recurringRepository = recurringRepository;
        this.recurringService = recurringService;
    }

    @GetMapping
    public List<RecurringExpense> getAll() {
        return recurringRepository.findAllByOrderByDayOfMonthAsc();
    }

    @PostMapping
    public RecurringExpense add(@RequestBody RecurringExpense body) {
        checkFields(body);
        if (body.getStartDate() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "First date is required");
        }
        if (body.getStartDate().isBefore(LocalDate.now().minusMonths(24))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "First date is too far back");
        }

        body.setId(null);
        body.setDayOfMonth(body.getStartDate().getDayOfMonth());
        body.setLastGenerated(null);
        body.setActive(true);

        RecurringExpense saved = recurringRepository.save(body);
        recurringService.generateDue();
        return saved;
    }

    @PutMapping("/{id}")
    public RecurringExpense update(@PathVariable Integer id, @RequestBody RecurringExpense body) {
        RecurringExpense rule = recurringRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rule not found"));
        checkFields(body);

        boolean resuming = !rule.isActive() && body.isActive();

        rule.setAmount(body.getAmount());
        rule.setNote(body.getNote());
        rule.setCategory(body.getCategory());
        rule.setActive(body.isActive());

        if (resuming) {
            recurringService.markCaughtUp(rule);
        }
        return recurringRepository.save(rule);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        recurringRepository.deleteById(id);
    }

    private void checkFields(RecurringExpense body) {
        if (body.getAmount() == null || body.getAmount().signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Amount must be more than 0");
        }
        if (body.getCategory() == null || body.getCategory().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Pick a button");
        }
    }
}