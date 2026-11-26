package com.healthdekho.repository;

import com.healthdekho.entity.Policy;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for registered insurance policies.
 *
 * Provides customer-specific policy retrieval,
 * duplicate registration checks and paginated policy search.
 */
public interface Policies extends JpaRepository<Policy, Long> {

    /**
     * Retrieves all policies registered by a customer.
     */
    List<Policy> findByCustomerId(Long customerId);

    /**
     * Retrieves a policy belonging to a specific customer
     * using its unique policy number.
     */
    Optional<Policy> findByPolicyNumberAndCustomerId(
            String policyNumber,
            Long customerId
    );

    /**
     * Checks whether a customer has already registered
     * a particular insurance product.
     */
    boolean existsByCustomerIdAndProductId(
            Long customerId,
            Long productId
    );

    /**
     * Searches for a customer's policy by policy number
     * with pagination support.
     */
    Page<Policy> findByCustomerIdAndPolicyNumber(
            Long customerId,
            String policyNumber,
            Pageable pageable
    );

    /**
     * Searches policies by customer name using
     * case-insensitive partial matching and pagination.
     */
    Page<Policy> findByCustomerIdAndCustomerFullNameContainingIgnoreCase(
            Long customerId,
            String customerName,
            Pageable pageable
    );

    /**
     * Searches for a policy using the policy number
     * and customer's date of birth with pagination.
     */
    Page<Policy> findByCustomerIdAndPolicyNumberAndCustomerDateOfBirth(
            Long customerId,
            String policyNumber,
            LocalDate dateOfBirth,
            Pageable pageable
    );
}