package com.healthdekho.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Data transfer object representing an individual
 * premium payment transaction.
 *
 * Contains transaction reference, installment identifier,
 * payment date, paid amount, penalty amount and payment method.
 *
 * Used for displaying customer premium payment history.
 */
public record PaymentDto(
        String transactionReference,
        Long installmentId,
        LocalDate paymentDate,
        BigDecimal amountPaid,
        BigDecimal penaltyAmount,
        String paymentMethod
) {
}