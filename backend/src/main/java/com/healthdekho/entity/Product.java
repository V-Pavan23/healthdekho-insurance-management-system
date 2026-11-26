package com.healthdekho.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

import org.hibernate.annotations.Check;

import java.math.BigDecimal;

/**
 * Represents an insurance product available in the
 * HealthDekho insurance product catalog.
 *
 * Stores policy terms, premium details, coverage amount
 * and customer age eligibility requirements.
 */
@Entity
@Table(
        name = "insurance_product",
        indexes = @Index(columnList = "active")
)
@Check(
        constraints = "premium_amount > 0 "
                + "AND sum_insured > 0 "
                + "AND term_months > 0 "
                + "AND min_entry_age >= 0 "
                + "AND max_entry_age >= min_entry_age"
)
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "product_id")
    private Long id;

    @Column(unique = true, nullable = false)
    private String productCode;

    @Column(nullable = false)
    private String policyName;

    @Column(nullable = false)
    private String policyType;

    @Column(nullable = false)
    private String premiumFrequency;

    private int termMonths;

    private int minEntryAge;

    private int maxEntryAge;

    @Column(precision = 19, scale = 2, nullable = false)
    private BigDecimal premiumAmount;

    @Column(precision = 19, scale = 2, nullable = false)
    private BigDecimal sumInsured;

    private boolean active;

    /**
     * Default constructor required by JPA.
     */
    public Product() {
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProductCode() {
        return productCode;
    }

    public void setProductCode(String productCode) {
        this.productCode = productCode;
    }

    public String getPolicyName() {
        return policyName;
    }

    public void setPolicyName(String policyName) {
        this.policyName = policyName;
    }

    public String getPolicyType() {
        return policyType;
    }

    public void setPolicyType(String policyType) {
        this.policyType = policyType;
    }

    public String getPremiumFrequency() {
        return premiumFrequency;
    }

    public void setPremiumFrequency(String premiumFrequency) {
        this.premiumFrequency = premiumFrequency;
    }

    public int getTermMonths() {
        return termMonths;
    }

    public void setTermMonths(int termMonths) {
        this.termMonths = termMonths;
    }

    public int getMinEntryAge() {
        return minEntryAge;
    }

    public void setMinEntryAge(int minEntryAge) {
        this.minEntryAge = minEntryAge;
    }

    public int getMaxEntryAge() {
        return maxEntryAge;
    }

    public void setMaxEntryAge(int maxEntryAge) {
        this.maxEntryAge = maxEntryAge;
    }

    public BigDecimal getPremiumAmount() {
        return premiumAmount;
    }

    public void setPremiumAmount(BigDecimal premiumAmount) {
        this.premiumAmount = premiumAmount;
    }

    public BigDecimal getSumInsured() {
        return sumInsured;
    }

    public void setSumInsured(BigDecimal sumInsured) {
        this.sumInsured = sumInsured;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}