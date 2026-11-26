package com.healthdekho.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Represents an AI-powered insurance recommendation
 * request submitted by a HealthDekho customer.
 *
 * Stores customer preferences, calculated age,
 * AI model information and prompt audit details.
 */
@Entity
@Table(
        name = "ai_recommendation_request",
        indexes = {
                @Index(columnList = "customer_id"),
                @Index(columnList = "requested_at")
        }
)
public class RecommendationRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "recommendation_request_id")
    private Long id;

    /**
     * Customer who requested insurance recommendations.
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(columnDefinition = "text")
    private String insuranceGoals;

    private Integer preferredTerm;

    private String preferredPolicyType;

    private Integer calculatedAge;

    @Column(nullable = false)
    private String modelName;

    @Column(nullable = false)
    private String modelVersion;

    @Column(nullable = false)
    private String promptVersion;

    @Column(columnDefinition = "text")
    private String prompt;

    @Column(name = "requested_at", nullable = false)
    private Instant requestedAt = Instant.now();

    /**
     * Default constructor required by JPA.
     */
    public RecommendationRequest() {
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

    public String getInsuranceGoals() {
        return insuranceGoals;
    }

    public void setInsuranceGoals(String insuranceGoals) {
        this.insuranceGoals = insuranceGoals;
    }

    public Integer getPreferredTerm() {
        return preferredTerm;
    }

    public void setPreferredTerm(Integer preferredTerm) {
        this.preferredTerm = preferredTerm;
    }

    public String getPreferredPolicyType() {
        return preferredPolicyType;
    }

    public void setPreferredPolicyType(
            String preferredPolicyType) {

        this.preferredPolicyType = preferredPolicyType;
    }

    public Integer getCalculatedAge() {
        return calculatedAge;
    }

    public void setCalculatedAge(Integer calculatedAge) {
        this.calculatedAge = calculatedAge;
    }

    public String getModelName() {
        return modelName;
    }

    public void setModelName(String modelName) {
        this.modelName = modelName;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public void setModelVersion(String modelVersion) {
        this.modelVersion = modelVersion;
    }

    public String getPromptVersion() {
        return promptVersion;
    }

    public void setPromptVersion(String promptVersion) {
        this.promptVersion = promptVersion;
    }

    public String getPrompt() {
        return prompt;
    }

    public void setPrompt(String prompt) {
        this.prompt = prompt;
    }

    public Instant getRequestedAt() {
        return requestedAt;
    }

    public void setRequestedAt(Instant requestedAt) {
        this.requestedAt = requestedAt;
    }
}