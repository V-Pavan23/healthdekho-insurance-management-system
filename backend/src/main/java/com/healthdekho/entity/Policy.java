package com.healthdekho.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

/**
 * Represents an insurance policy registered by a customer.
 *
 * Maps to the customer_policies table in the shared
 * AWS RDS PostgreSQL database.
 */
@Entity
@Table(
        name = "customer_policies",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_customer_product",
                columnNames = {"customer_id", "product_id"}
        )
)
public class Policy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "policy_id")
    private Long id;

    @Column(
            name = "policy_number",
            length = 40,
            unique = true,
            nullable = false
    )
    private String policyNumber;

    /**
     * Customer who registered the insurance policy.
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    /**
     * Insurance product associated with the policy.
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "policy_start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "policy_maturity_date", nullable = false)
    private LocalDate maturityDate;

    @Column(name = "policy_term_years", nullable = false)
    private int policyTermYears;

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

    @Column(
            name = "sum_insured",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal sumInsured;

    @Column(
            name = "total_premium_payable",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal totalPremiumPayable;

    @Column(name = "policy_status", length = 20)
    private String status = "ACTIVE";

    @Column(name = "created_at")
    private LocalDateTime createdAt =
            LocalDateTime.now(ZoneOffset.UTC);

    /**
     * Default constructor required by JPA.
     */
    public Policy() {
    }

    /**
     * Ensures mandatory policy information is populated
     * before inserting a new customer policy.
     */
    @PrePersist
    private void beforeInsert() {

        if (policyTermYears <= 0 && product != null) {
            policyTermYears = product.getPolicyTermYears();
        }

        if (policyTermYears <= 0) {
            throw new IllegalStateException(
                    "Policy term must be greater than zero"
            );
        }

        if (status == null) {
            status = "ACTIVE";
        }

        if (createdAt == null) {
            createdAt = LocalDateTime.now(ZoneOffset.UTC);
        }
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPolicyNumber() {
        return policyNumber;
    }

    public void setPolicyNumber(String policyNumber) {
        this.policyNumber = policyNumber;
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

        if (product != null) {
            this.policyTermYears = product.getPolicyTermYears();
        }
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getMaturityDate() {
        return maturityDate;
    }

    public void setMaturityDate(LocalDate maturityDate) {
        this.maturityDate = maturityDate;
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
     * Converts the stored policy duration into months
     * for application calculations.
     */
    public int getTermMonths() {
        return Math.multiplyExact(policyTermYears, 12);
    }

    public void setTermMonths(int termMonths) {

        if (termMonths <= 0 || termMonths % 12 != 0) {
            throw new IllegalArgumentException(
                    "Policy term must be a positive whole number of years"
            );
        }

        this.policyTermYears = termMonths / 12;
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

    public BigDecimal getSumInsured() {
        return sumInsured;
    }

    public void setSumInsured(BigDecimal sumInsured) {
        this.sumInsured = sumInsured;
    }

    public BigDecimal getTotalPremiumPayable() {
        return totalPremiumPayable;
    }

    public void setTotalPremiumPayable(
            BigDecimal totalPremiumPayable) {

        this.totalPremiumPayable = totalPremiumPayable;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    /**
     * Preserves the existing Instant-based application interface
     * while storing a PostgreSQL timestamp without time zone.
     */
    public Instant getCreatedAt() {

        return createdAt == null
                ? null
                : createdAt.toInstant(ZoneOffset.UTC);
    }

    public void setCreatedAt(Instant createdAt) {

        this.createdAt = createdAt == null
                ? null
                : LocalDateTime.ofInstant(
                        createdAt,
                        ZoneOffset.UTC
                );
    }
}