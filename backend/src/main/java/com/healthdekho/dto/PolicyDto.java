package com.healthdekho.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Data transfer object representing a registered insurance policy.
 *
 * Contains customer information, policy details, premium amounts,
 * coverage information and calculated payment summaries.
 *
 * Used by the dashboard, premium payment and policy search APIs.
 */
public record PolicyDto(
        String policyNumber,
        String customerName,
        LocalDate dateOfBirth,
        String policyName,
        String policyType,
        int termMonths,
        LocalDate startDate,
        LocalDate maturityDate,
        String premiumFrequency,
        BigDecimal premiumAmount,
        BigDecimal sumInsured,
        String status,
        BigDecimal totalPremiumPayable,
        BigDecimal totalPremiumPaid,
        BigDecimal remainingPremium,
        String paymentStatus
) {
}