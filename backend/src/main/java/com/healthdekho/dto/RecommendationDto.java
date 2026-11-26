package com.healthdekho.dto;

/**
 * Data transfer object representing a validated
 * AI-generated insurance recommendation.
 *
 * Contains the persisted recommendation item identifier,
 * insurance product details, recommendation reason
 * and customer suitability level.
 *
 * Used for displaying AI recommendations and supporting
 * recommendation-based policy registration.
 */
public record RecommendationDto(
        Long itemId,
        ProductDto product,
        String recommendationReason,
        String suitability
) {
}