package com.budgettracker.budget_tracker;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ExpenseRepository extends JpaRepository<Expense, Integer> {

    List<Expense> findAllByOrderBySpentAtDesc();

    List<Expense> findBySpentAtGreaterThanEqualAndSpentAtLessThanOrderBySpentAtDesc(
            LocalDateTime start, LocalDateTime end);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.spentAt >= :start AND e.spentAt < :end")
    BigDecimal sumBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT new com.budgettracker.budget_tracker.CategoryTotal(c.name, c.color, SUM(e.amount)) "
            + "FROM Expense e JOIN e.category c "
            + "WHERE e.spentAt >= :start AND e.spentAt < :end "
            + "GROUP BY c.name, c.color ORDER BY SUM(e.amount) DESC")
    List<CategoryTotal> totalsByCategory(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}