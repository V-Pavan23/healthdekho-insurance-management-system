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

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

/**
 * Represents an individual premium payment transaction
 * made against an insurance policy installment.
 *
 * Maps to the premium_payments table in the shared
 * AWS RDS PostgreSQL database.
 *
 * Premium and penalty payments are stored separately.
 */
@Entity
@Table(name = "premium_payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "payment_id")
    private Long id;

    /**
     * Premium installment associated with this payment.
     */
    @ManyToOne(optional = false)
    @JoinColumn(name = "installment_id", nullable = false)
    private Installment installment;

    @Column(
            name = "receipt_number",
            length = 50,
            nullable = false
    )
    private String receiptNumber;

    @Column(
            name = "payment_date",
            nullable = false
    )
    private LocalDate paymentDate;

    /**
     * Amount paid towards the original premium.
     */
    @Column(
            name = "premium_paid",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal premiumPaid = BigDecimal.ZERO;

    /**
     * Amount paid towards the applicable penalty.
     */
    @Column(
            name = "penalty_paid",
            precision = 15,
            scale = 2
    )
    private BigDecimal penaltyPaid = BigDecimal.ZERO;

    @Column(
            name = "payment_method",
            length = 30
    )
    private String paymentMethod;

    @Column(
            name = "transaction_reference",
            length = 100,
            unique = true
    )
    private String transactionReference;

    @Column(name = "created_at")
    private LocalDateTime createdAt =
            LocalDateTime.now(ZoneOffset.UTC);

    /**
     * Default constructor required by JPA.
     */
    public Payment() {
    }

    /**
     * Generates mandatory receipt information
     * and validates payment amounts before persistence.
     */
    @PrePersist
    private void beforeInsert() {

        if (receiptNumber == null
                || receiptNumber.isBlank()) {

            receiptNumber = "REC-" + UUID.randomUUID();
        }

        if (createdAt == null) {
            createdAt = LocalDateTime.now(ZoneOffset.UTC);
        }

        if (penaltyPaid == null) {
            penaltyPaid = BigDecimal.ZERO;
        }

        if (premiumPaid == null
                || premiumPaid.signum() <= 0) {

            throw new IllegalStateException(
                    "Premium paid must be greater than zero"
            );
        }

        if (penaltyPaid.signum() < 0) {

            throw new IllegalStateException(
                    "Penalty paid cannot be negative"
            );
        }
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Installment getInstallment() {
        return installment;
    }

    public void setInstallment(Installment installment) {
        this.installment = installment;
    }

    public String getReceiptNumber() {
        return receiptNumber;
    }

    public void setReceiptNumber(String receiptNumber) {
        this.receiptNumber = receiptNumber;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }

    public BigDecimal getPremiumPaid() {
        return premiumPaid;
    }

    public void setPremiumPaid(BigDecimal premiumPaid) {
        this.premiumPaid = premiumPaid;
    }

    public BigDecimal getPenaltyPaid() {

        return penaltyPaid == null
                ? BigDecimal.ZERO
                : penaltyPaid;
    }

    public void setPenaltyPaid(BigDecimal penaltyPaid) {

        this.penaltyPaid = penaltyPaid == null
                ? BigDecimal.ZERO
                : penaltyPaid;
    }

    /**
     * Returns the total payment amount for the
     * existing service and frontend interfaces.
     */
    public BigDecimal getAmountPaid() {

        return premiumPaid.add(getPenaltyPaid());
    }

    /**
     * Compatibility method for existing application code.
     *
     * The payment service should explicitly allocate
     * premium and penalty components for new payments.
     */
    public void setAmountPaid(BigDecimal amountPaid) {

        this.premiumPaid =
                amountPaid.subtract(getPenaltyPaid());
    }

    /**
     * Returns the actual penalty portion paid.
     */
    public BigDecimal getPenaltyAmount() {
        return getPenaltyPaid();
    }

    /**
     * Updates the penalty component while preserving
     * the total transaction amount.
     */
    public void setPenaltyAmount(BigDecimal penaltyAmount) {

        BigDecimal totalAmount = getAmountPaid();

        setPenaltyPaid(penaltyAmount);

        this.premiumPaid =
                totalAmount.subtract(getPenaltyPaid());
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public void setTransactionReference(
            String transactionReference) {

        this.transactionReference = transactionReference;
    }

    /**
     * Preserves the existing Instant-based application
     * interface while storing a PostgreSQL timestamp.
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