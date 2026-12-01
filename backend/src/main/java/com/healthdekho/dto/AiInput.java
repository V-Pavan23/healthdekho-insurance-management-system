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
 * Applies Bean Validation according to the shared
 * AWS RDS database constraints.
 */
public record AiInput(

        @PastOrPresent
        LocalDate dateOfBirth,

        @Size(
                max = 500,
                message = "Insurance goals cannot exceed 500 characters"
        )
        String insuranceGoals,

        @Positive
        Integer preferredTerm,

        String preferredPolicyType

) {
}