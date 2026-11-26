package com.healthdekho.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/**
 * Represents an individual insurance product
 * recommended by the AI recommendation service.
 *
 * Stores the recommended product, ranking, recommendation
 * reason, suitability and registration selection status.
 */
@Entity
@Table(
        name = "ai_recommendation_item",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {
                        "recommendation_request_id",
                        "product_id"
                }
        )
)
public class RecommendationItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "recommendation_item_id")
    private Long id;

    /**
     * AI recommendation request associated with this item.
     */
    @ManyToOne(optional = false)
    @JoinColumn(
            name = "recommendation_request_id",
            nullable = false
    )
    private RecommendationRequest request;

    /**
     * Insurance product recommended by the AI model.
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    private int rankOrder;

    @Column(columnDefinition = "text")
    private String recommendationReason;

    @Column(nullable = false)
    private String suitability;

    private boolean selectedForRegistration;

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

    public RecommendationRequest getRequest() {
        return request;
    }

    public void setRequest(RecommendationRequest request) {
        this.request = request;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public int getRankOrder() {
        return rankOrder;
    }

    public void setRankOrder(int rankOrder) {
        this.rankOrder = rankOrder;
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

    public boolean isSelectedForRegistration() {
        return selectedForRegistration;
    }

    public void setSelectedForRegistration(
            boolean selectedForRegistration) {

        this.selectedForRegistration =
                selectedForRegistration;
    }
}