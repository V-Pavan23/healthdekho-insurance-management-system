package com.healthdekho.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * Data transfer object representing an individual
 * installment payment within a premium payment request.
 *
 * Validates the installment identifier and payment amount
 * according to the shared RDS database constraints.
 */
public record PaymentLine(

        @NotNull
        Long installmentId,

        @NotNull
        @DecimalMin(
                value = "0.01",
                message = "Payment amount must be at least 0.01"
        )
        @Digits(
                integer = 13,
                fraction = 2,
                message = "Payment amount exceeds the allowed precision"
        )
        BigDecimal amount

) {
}