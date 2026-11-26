package com.healthdekho.dto;

import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Data transfer object representing customer input
 * for AI-based insurance recommendations.
 *
 * Contains the customer's date of birth, insurance goals,
 * preferred policy duration and preferred insurance type.
 *
 * Applies Bean Validation to customer-provided preferences
 * before processing them in the AI integration layer.
 */
public record AiInput(

        @PastOrPresent
        LocalDate dateOfBirth,

        @Size(max = 2000)
        String insuranceGoals,

        @Positive
        Integer preferredTerm,

        String preferredPolicyType

) {
}