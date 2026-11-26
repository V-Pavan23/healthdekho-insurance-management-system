package com.healthdekho.repository;

import com.healthdekho.entity.RecommendationRequest;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository interface for AI recommendation request
 * database operations.
 *
 * Provides persistence and retrieval functionality
 * for customer recommendation requests, insurance
 * preferences and AI model audit information.
 */
public interface Requests
        extends JpaRepository<RecommendationRequest, Long> {
}