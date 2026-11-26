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
 * before processing the payment in the service layer.
 */
public record PaymentLine(

        @NotNull
        Long installmentId,

        @NotNull
        @DecimalMin("0.01")
        @Digits(integer = 17, fraction = 2)
        BigDecimal amount

) {
}