package com.healthdekho.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.UUID;

/**
 * Data transfer object representing a premium payment request.
 *
 * Supports single and multiple installment payments using
 * a unique request identifier, payment lines and payment method.
 *
 * Applies Bean Validation to the request and its payment lines.
 */
public record PaymentRequest(

        @NotNull
        UUID requestId,

        @NotEmpty
        List<@Valid PaymentLine> lines,

        @NotBlank
        String paymentMethod

) {
}