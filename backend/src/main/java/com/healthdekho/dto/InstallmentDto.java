package com.healthdekho.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Data transfer object representing an individual
 * premium installment associated with a registered policy.
 *
 * Contains installment dates, scheduled premium amounts,
 * paid amounts, applicable penalties, outstanding amounts
 * and the current payment status.
 */
public record InstallmentDto(
        Long id,
        int installmentNumber,
        LocalDate dueDate,
        LocalDate gracePeriodEndDate,
        BigDecimal scheduledAmount,
        BigDecimal paidAmount,
        BigDecimal penalty,
        BigDecimal outstanding,
        String paymentStatus
) {
}