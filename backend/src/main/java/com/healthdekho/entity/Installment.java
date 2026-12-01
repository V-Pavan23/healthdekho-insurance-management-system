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

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Represents an individual premium installment
 * associated with a registered insurance policy.
 *
 * Maps to the premium_installments table in the
 * shared AWS RDS PostgreSQL database.
 */
@Entity
@Table(
        name = "premium_installments",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {
                        "policy_id",
                        "installment_number"
                }
        )
)
public class Installment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "installment_id")
    private Long id;

    /**
     * Registered insurance policy associated
     * with this premium installment.
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "policy_id", nullable = false)
    private Policy policy;

    @Column(
            name = "installment_number",
            nullable = false
    )
    private int installmentNumber;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(
            name = "grace_period_end_date",
            nullable = false
    )
    private LocalDate gracePeriodEndDate;

    /**
     * Original scheduled premium amount.
     */
    @Column(
            name = "premium_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal scheduledAmount;

    /**
     * Total amount paid towards the installment,
     * including applicable penalty payments.
     */
    @Column(
            name = "amount_paid",
            precision = 15,
            scale = 2
    )
    private BigDecimal paidAmount = BigDecimal.ZERO;

    /**
     * Applicable overdue payment penalty.
     */
    @Column(
            name = "penalty_amount",
            precision = 15,
            scale = 2
    )
    private BigDecimal penalty = BigDecimal.ZERO;

    @Column(
            name = "payment_status",
            length = 20
    )
    private String paymentStatus = "PENDING";

    /**
     * Default constructor required by JPA.
     */
    public Installment() {
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Policy getPolicy() {
        return policy;
    }

    public void setPolicy(Policy policy) {
        this.policy = policy;
    }

    public int getInstallmentNumber() {
        return installmentNumber;
    }

    public void setInstallmentNumber(
            int installmentNumber) {

        this.installmentNumber = installmentNumber;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public LocalDate getGracePeriodEndDate() {
        return gracePeriodEndDate;
    }

    public void setGracePeriodEndDate(
            LocalDate gracePeriodEndDate) {

        this.gracePeriodEndDate = gracePeriodEndDate;
    }

    public BigDecimal getScheduledAmount() {
        return scheduledAmount;
    }

    public void setScheduledAmount(
            BigDecimal scheduledAmount) {

        this.scheduledAmount = scheduledAmount;
    }

    public BigDecimal getPaidAmount() {

        return paidAmount == null
                ? BigDecimal.ZERO
                : paidAmount;
    }

    public void setPaidAmount(BigDecimal paidAmount) {

        this.paidAmount = paidAmount == null
                ? BigDecimal.ZERO
                : paidAmount;
    }

    public BigDecimal getPenalty() {

        return penalty == null
                ? BigDecimal.ZERO
                : penalty;
    }

    public void setPenalty(BigDecimal penalty) {

        this.penalty = penalty == null
                ? BigDecimal.ZERO
                : penalty;
    }

    public String getPaymentStatus() {

        return paymentStatus == null
                ? "PENDING"
                : paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }
}