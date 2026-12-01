package com.healthdekho.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;

/**
 * Represents an insurance product available in the
 * HealthDekho insurance product catalog.
 *
 * Maps to the shared AWS RDS insurance_products table.
 * Policy duration is stored in years in the database
 * and converted to months for application business logic.
 */
@Entity
@Table(name = "insurance_products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "product_id")
    private Long id;

    @Column(
            name = "product_code",
            length = 30,
            unique = true,
            nullable = false
    )
    private String productCode;

    @Column(
            name = "policy_name",
            length = 150,
            nullable = false
    )
    private String policyName;

    @Column(
            name = "policy_type",
            length = 50,
            nullable = false
    )
    private String policyType;

    @Column(
            name = "policy_term_years",
            nullable = false
    )
    private int policyTermYears;

    @Column(
            name = "sum_insured",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal sumInsured;

    @Column(
            name = "premium_frequency",
            length = 20,
            nullable = false
    )
    private String premiumFrequency;

    @Column(
            name = "premium_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal premiumAmount;

    @Column(name = "min_entry_age")
    private Integer minEntryAge = 18;

    @Column(name = "max_entry_age")
    private Integer maxEntryAge = 65;

    @Column(name = "active")
    private Boolean active = true;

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

    public int getPolicyTermYears() {
        return policyTermYears;
    }

    public void setPolicyTermYears(int policyTermYears) {

        if (policyTermYears <= 0) {
            throw new IllegalArgumentException(
                    "Policy term must be greater than zero"
            );
        }

        this.policyTermYears = policyTermYears;
    }

    /**
     * Converts the database policy duration from years
     * to months for existing application functionality.
     */
    public int getTermMonths() {
        return Math.multiplyExact(policyTermYears, 12);
    }

    /**
     * Converts application policy duration from months
     * to years before database persistence.
     */
    public void setTermMonths(int termMonths) {

        if (termMonths <= 0 || termMonths % 12 != 0) {
            throw new IllegalArgumentException(
                    "Policy term must be a positive whole number of years"
            );
        }

        this.policyTermYears = termMonths / 12;
    }

    public BigDecimal getSumInsured() {
        return sumInsured;
    }

    public void setSumInsured(BigDecimal sumInsured) {
        this.sumInsured = sumInsured;
    }

    public String getPremiumFrequency() {
        return premiumFrequency;
    }

    public void setPremiumFrequency(String premiumFrequency) {
        this.premiumFrequency = premiumFrequency;
    }

    public BigDecimal getPremiumAmount() {
        return premiumAmount;
    }

    public void setPremiumAmount(BigDecimal premiumAmount) {
        this.premiumAmount = premiumAmount;
    }

    public int getMinEntryAge() {
        return minEntryAge != null ? minEntryAge : 18;
    }

    public void setMinEntryAge(int minEntryAge) {
        this.minEntryAge = minEntryAge;
    }

    public int getMaxEntryAge() {
        return maxEntryAge != null ? maxEntryAge : 65;
    }

    public void setMaxEntryAge(int maxEntryAge) {
        this.maxEntryAge = maxEntryAge;
    }

    public boolean isActive() {
        return Boolean.TRUE.equals(active);
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}   