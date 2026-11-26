package com.healthdekho.repository;

import com.healthdekho.entity.Product;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for insurance product database operations.
 *
 * Provides methods for retrieving active insurance products
 * and locating products using their unique product codes.
 */
public interface Products extends JpaRepository<Product, Long> {

    /**
     * Retrieves all active insurance products.
     *
     * @return list of active insurance products
     */
    List<Product> findByActiveTrue();

    /**
     * Retrieves an insurance product using its unique product code.
     *
     * @param productCode unique insurance product code
     * @return an Optional containing the product, if found
     */
    Optional<Product> findByProductCode(String productCode);
}