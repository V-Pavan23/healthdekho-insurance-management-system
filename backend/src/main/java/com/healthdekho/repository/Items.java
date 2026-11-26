package com.healthdekho.repository;

import com.healthdekho.entity.RecommendationItem;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repository interface for AI recommendation item
 * database operations.
 *
 * Provides recommendation persistence and customer-specific
 * recommendation retrieval during policy registration.
 */
public interface Items
        extends JpaRepository<RecommendationItem, Long> {

    /**
     * Retrieves a recommendation item belonging to
     * a specific customer.
     *
     * @param recommendationItemId unique recommendation item ID
     * @param customerId unique customer ID
     * @return an Optional containing the recommendation item
     */
    Optional<RecommendationItem> findByIdAndRequestCustomerId(
            Long recommendationItemId,
            Long customerId
    );
}