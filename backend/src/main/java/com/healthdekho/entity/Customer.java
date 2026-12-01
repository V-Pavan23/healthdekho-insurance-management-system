package com.healthdekho.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

/**
 * Represents a registered HealthDekho customer.
 *
 * Maps directly to the customers table in the
 * shared AWS RDS PostgreSQL database.
 */
@Entity
@Table(name = "customers")
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "customer_id")
    private Long id;

    @Column(
            name = "customer_name",
            length = 100,
            nullable = false
    )
    private String fullName;

    @Column(
            name = "date_of_birth",
            nullable = false
    )
    private LocalDate dateOfBirth;

    @Column(
            name = "email",
            length = 150,
            unique = true,
            nullable = false
    )
    private String email;

    @Column(
            name = "phone_number",
            length = 15,
            nullable = false
    )
    private String phone;

    @Column(
            name = "address",
            length = 250
    )
    private String address;

    @Column(name = "created_at")
    private LocalDateTime createdAt =
            LocalDateTime.now(ZoneOffset.UTC);

    /**
     * Default constructor required by JPA.
     */
    public Customer() {
    }

    // Getters and setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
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