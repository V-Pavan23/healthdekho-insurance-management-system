package com.healthdekho.config;

import com.healthdekho.repository.Customers;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Spring Security configuration responsible for customer
 * authentication, password hashing and API protection.
 *
 * Supports both standalone backend development and combined
 * React and Spring Boot executable JAR deployment.
 *
 * Uses database-backed authentication with BCrypt password
 * hashing and stateless HTTP Basic authentication.
 */
@Configuration
public class SecurityConfig {

    /**
     * Provides BCrypt password hashing for securely storing
     * and verifying customer passwords.
     */
    @Bean
    public PasswordEncoder encoder() {

        return new BCryptPasswordEncoder();
    }

    /**
     * Loads registered and active customers from the database
     * for Spring Security authentication.
     */
    @Bean
    public UserDetailsService users(Customers customers) {

        return email -> customers.findByEmail(email)

                // Allow authentication only for active customers.
                .filter(customer ->
                        "ACTIVE".equals(customer.getStatus()))

                // Convert the customer entity into Spring Security user details.
                .map(customer -> User
                        .withUsername(customer.getEmail())
                        .password(customer.getPasswordHash())
                        .roles("CUSTOMER")
                        .build())

                // Reject invalid or inactive customer accounts.
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "Invalid credentials"
                        ));
    }

    /**
     * Configures stateless customer authentication,
     * public frontend resources and protected REST APIs.
     */
    @Bean
    public SecurityFilterChain security(HttpSecurity http)
            throws Exception {

        return http

                // Preserve the existing stateless API CSRF configuration.
                .csrf(csrf -> csrf.disable())

                // Prevent server-side HTTP session creation.
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        ))

                // Configure frontend and backend authorization.
                .authorizeHttpRequests(auth -> auth

                        // Protect all application REST API endpoints.
                        .requestMatchers(
                                "/api",
                                "/api/**"
                        )
                        .hasRole("CUSTOMER")

                        // Allow public access to React application resources.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/",
                                "/index.html",
                                "/favicon.svg",
                                "/assets/**"
                        )
                        .permitAll()

                        // Allow React Router application entry points.
                        // Customer data remains protected by the REST APIs.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/login",
                                "/dashboard",
                                "/recommendations",
                                "/registration",
                                "/payments",
                                "/search"
                        )
                        .permitAll()

                        // Deny access to unspecified backend endpoints.
                        .anyRequest()
                        .denyAll()
                )

                // Preserve existing HTTP Basic authentication.
                .httpBasic(basic -> {
                })

                .build();
    }
}