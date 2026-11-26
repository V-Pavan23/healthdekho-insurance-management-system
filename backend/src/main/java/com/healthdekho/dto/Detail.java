package com.healthdekho.dto;

import java.util.List;

/**
 * Data transfer object representing the complete details
 * of a registered insurance policy.
 *
 * Combines policy information, premium installment schedules
 * and payment transaction history into a single API response.
 */
public record Detail(
        PolicyDto policy,
        List<InstallmentDto> installments,
        List<PaymentDto> history
) {
}