package com.healthdekho.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

/**
 * Represents an AI-generated insurance recommendation
 * for a registered HealthDekho customer.
 *
 * Maps directly to the policy_recommendations table
 * in the shared AWS RDS PostgreSQL database.
 */
@Entity
@Table(name = "policy_recommendations")
public class RecommendationItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "recommendation_id")
    private Long id;

    /**
     * Customer receiving the insurance recommendation.
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    /**
     * Insurance product recommended by the AI model.
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(
            name = "customer_goal",
            length = 500
    )
    private String insuranceGoals;

    @Column(
            name = "customer_age",
            nullable = false
    )
    private Integer calculatedAge;

    @Column(
            name = "recommendation_reason",
            columnDefinition = "text",
            nullable = false
    )
    private String recommendationReason;

    @Column(
            name = "suitability_description",
            columnDefinition = "text"
    )
    private String suitability;

    @Column(
            name = "ai_model",
            length = 100
    )
    private String modelName;

    @Column(name = "created_at")
    private LocalDateTime createdAt =
            LocalDateTime.now(ZoneOffset.UTC);

    /**
     * Default constructor required by JPA.
     */
    public RecommendationItem() {
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Customer getCustomer() {
        return customer;
    }

    public void setCustomer(Customer customer) {
        this.customer = customer;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public String getInsuranceGoals() {
        return insuranceGoals;
    }

    public void setInsuranceGoals(String insuranceGoals) {
        this.insuranceGoals = insuranceGoals;
    }

    public Integer getCalculatedAge() {
        return calculatedAge;
    }

    public void setCalculatedAge(Integer calculatedAge) {
        this.calculatedAge = calculatedAge;
    }

    public String getRecommendationReason() {
        return recommendationReason;
    }

    public void setRecommendationReason(
            String recommendationReason) {

        this.recommendationReason = recommendationReason;
    }

    public String getSuitability() {
        return suitability;
    }

    public void setSuitability(String suitability) {
        this.suitability = suitability;
    }

    public String getModelName() {
        return modelName;
    }

    public void setModelName(String modelName) {
        this.modelName = modelName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}