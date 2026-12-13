package com.budgettracker.budget_tracker;

import java.math.BigDecimal;

public record Summary(BigDecimal budget, BigDecimal spent, BigDecimal remaining, int daysLeft, BigDecimal dailySafe) {
}