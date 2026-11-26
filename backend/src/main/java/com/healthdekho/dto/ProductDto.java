package com.healthdekho.dto;

import java.math.BigDecimal;

/**
 * Data transfer object representing an insurance product.
 *
 * Exposes product information, policy terms, premium amounts,
 * coverage details and customer age eligibility requirements
 * to the frontend.
 */
public record ProductDto(
        Long id,
        String productCode,
        String policyName,
        String policyType,
        int termMonths,
        String premiumFrequency,
        BigDecimal premiumAmount,
        BigDecimal sumInsured,
        int minEntryAge,
        int maxEntryAge
) {
}