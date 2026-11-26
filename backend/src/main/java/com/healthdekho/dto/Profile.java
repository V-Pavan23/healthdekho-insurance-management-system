package com.healthdekho.dto;

import java.time.LocalDate;

/**
 * Data transfer object representing the authenticated
 * customer's profile information.
 *
 * Exposes only the customer information required
 * by the frontend without revealing sensitive
 * authentication or internal database details.
 */
public record Profile(
        String fullName,
        LocalDate dateOfBirth,
        String phone,
        String email
) {
}