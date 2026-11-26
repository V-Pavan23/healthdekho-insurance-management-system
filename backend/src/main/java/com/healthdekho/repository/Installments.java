package com.healthdekho.repository;

import com.healthdekho.entity.Installment;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for premium installment database operations.
 *
 * Provides installment schedule retrieval and pessimistic
 * locking to ensure safe concurrent payment processing.
 */
public interface Installments
        extends JpaRepository<Installment, Long> {

    /**
     * Retrieves all installments associated with a policy,
     * ordered by their installment numbers.
     *
     * @param policyId unique policy identifier
     * @return ordered list of premium installments
     */
    List<Installment> findByPolicyIdOrderByInstallmentNumber(
            Long policyId
    );

    /**
     * Retrieves and locks an installment for payment processing.
     *
     * Prevents concurrent transactions from modifying
     * the same installment until the current transaction completes.
     *
     * @param installmentId unique installment identifier
     * @return an Optional containing the locked installment
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT i
            FROM Installment i
            WHERE i.id = :installmentId
            """)
    Optional<Installment> locked(
            @Param("installmentId") Long installmentId
    );
}