package com.healthdekho.repository;

import com.healthdekho.entity.Customer;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repository interface for customer-related database operations.
 *
 * Provides customer lookup functionality used during
 * authentication and customer profile retrieval.
 */
public interface Customers extends JpaRepository<Customer, Long> {

    /**
     * Retrieves a customer using their registered email address.
     *
     * @param email registered customer email address
     * @return an Optional containing the customer, if found
     */
    Optional<Customer> findByEmail(String email);
}