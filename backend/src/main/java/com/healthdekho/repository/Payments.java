package com.healthdekho.repository;

import com.healthdekho.entity.Payment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repository interface for premium payment database operations.
 *
 * Provides duplicate transaction checks and payment
 * history retrieval for registered insurance policies.
 */
public interface Payments extends JpaRepository<Payment, Long> {

    /**
     * Checks whether a payment transaction already exists
     * using its unique transaction reference.
     *
     * @param transactionReference unique transaction reference
     * @return true if the transaction already exists
     */
    boolean existsByTransactionReference(
            String transactionReference
    );

    /**
     * Retrieves all payment transactions associated with
     * a policy, ordered from newest to oldest.
     *
     * @param policyId unique policy identifier
     * @return list of payment transactions
     */
    List<Payment> findByInstallmentPolicyIdOrderByCreatedAtDesc(
            Long policyId
    );
}