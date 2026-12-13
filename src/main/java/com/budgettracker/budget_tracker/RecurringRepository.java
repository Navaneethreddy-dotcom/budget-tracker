package com.budgettracker.budget_tracker;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RecurringRepository extends JpaRepository<RecurringExpense, Integer> {

    List<RecurringExpense> findByActiveTrue();

    List<RecurringExpense> findAllByOrderByDayOfMonthAsc();

    long countByCategoryId(Integer categoryId);

    @Modifying
    @Query("UPDATE RecurringExpense r SET r.category = :to WHERE r.category = :from")
    int moveCategory(@Param("from") Category from, @Param("to") Category to);
}
