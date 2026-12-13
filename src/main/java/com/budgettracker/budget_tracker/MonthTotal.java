package com.budgettracker.budget_tracker;

import java.math.BigDecimal;

public record MonthTotal(Integer year, Integer month, BigDecimal total) {
}