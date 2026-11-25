package com.healthdekho;

import jakarta.persistence.LockModeType;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;


// =============================================================
// CUSTOMER REPOSITORY
// =============================================================

/**
 * Provides database operations for customer accounts.
 */
interface Customers extends JpaRepository<Customer, Long> {

    Optional<Customer> findByEmail(String email);
}


// =============================================================
// INSURANCE PRODUCT REPOSITORY
// =============================================================

/**
 * Provides database operations for insurance products.
 */
interface Products extends JpaRepository<Product, Long> {

    List<Product> findByActiveTrue();

    Optional<Product> findByProductCode(String productCode);
}


// =============================================================
// CUSTOMER POLICY REPOSITORY
// =============================================================

/**
 * Provides policy retrieval, duplicate registration checks
 * and paginated policy search operations.
 */
interface Policies extends JpaRepository<Policy, Long> {

    List<Policy> findByCustomerId(Long customerId);

    Optional<Policy> findByPolicyNumberAndCustomerId(
            String policyNumber,
            Long customerId
    );

    boolean existsByCustomerIdAndProductId(
            Long customerId,
            Long productId
    );

    /**
     * Searches by policy number within the authenticated
     * customer's registered policies.
     */
    Page<Policy> findByCustomerIdAndPolicyNumber(
            Long customerId,
            String policyNumber,
            Pageable pageable
    );

    /**
     * Searches by customer name using case-insensitive
     * partial matching and pagination.
     */
    Page<Policy> findByCustomerIdAndCustomerFullNameContainingIgnoreCase(
            Long customerId,
            String customerName,
            Pageable pageable
    );

    /**
     * Searches by policy number and customer date of birth
     * while enforcing customer ownership.
     */
    Page<Policy> findByCustomerIdAndPolicyNumberAndCustomerDateOfBirth(
            Long customerId,
            String policyNumber,
            LocalDate dateOfBirth,
            Pageable pageable
    );
}


// =============================================================
// PREMIUM INSTALLMENT REPOSITORY
// =============================================================

/**
 * Provides installment retrieval and locking operations
 * for safe premium payment processing.
 */
interface Installments extends JpaRepository<Installment, Long> {

    List<Installment> findByPolicyIdOrderByInstallmentNumber(
            Long policyId
    );

    /**
     * Locks an installment during payment processing
     * to prevent concurrent payment updates.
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


// =============================================================
// PREMIUM PAYMENT REPOSITORY
// =============================================================

/**
 * Provides payment history retrieval and duplicate
 * transaction detection.
 */
interface Payments extends JpaRepository<Payment, Long> {

    boolean existsByTransactionReference(
            String transactionReference
    );

    List<Payment> findByInstallmentPolicyIdOrderByCreatedAtDesc(
            Long policyId
    );
}


// =============================================================
// AI RECOMMENDATION REQUEST REPOSITORY
// =============================================================

/**
 * Stores AI recommendation requests and model metadata
 * for recommendation history and audit purposes.
 */
interface Requests
        extends JpaRepository<RecommendationRequest, Long> {

}


// =============================================================
// AI RECOMMENDATION ITEM REPOSITORY
// =============================================================

/**
 * Stores individual AI-generated insurance recommendations
 * and supports customer ownership validation.
 */
interface Items extends JpaRepository<RecommendationItem, Long> {

    Optional<RecommendationItem> findByIdAndRequestCustomerId(
            Long recommendationItemId,
            Long customerId
    );
}