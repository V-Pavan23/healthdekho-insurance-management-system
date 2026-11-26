package com.healthdekho.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/**
 * Data transfer object representing an insurance
 * policy registration request.
 *
 * Contains the selected insurance product, requested
 * policy start date and optional AI recommendation reference.
 */
public record Registration(

        @NotNull
        Long productId,

        @NotNull
        LocalDate startDate,

        Long recommendationItemId

) {
}