package com.healthdekho.config;

import com.healthdekho.repository.Customers;

import org.springframework.beans.factory.annotation.Value;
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
 * Configures customer authentication, password encoding
 * and REST API authorization.
 */
@Configuration
public class SecurityConfig {

    /**
     * Common assessment password supplied through
     * the environment configuration.
     */
    @Value("${INSURANCE_ADMIN_PASSWORD:}")
    private String adminPassword;

    /**
     * Provides BCrypt password encoding.
     */
    @Bean
    public PasswordEncoder encoder() {

        return new BCryptPasswordEncoder();
    }

    /**
     * Authenticates existing customers using their registered
     * email address and the configured assessment password.
     *
     * No new customer records or database columns are created.
     */
    @Bean
    public UserDetailsService users(
            Customers customers,
            PasswordEncoder passwordEncoder) {

        // Disable authentication when no password is configured.
        if (adminPassword == null || adminPassword.isBlank()) {

            return email -> {
                throw new UsernameNotFoundException(
                        "Invalid credentials"
                );
            };
        }

        // Encode the configured password once during startup.
        String encodedPassword =
                passwordEncoder.encode(adminPassword);

        return email -> {

            // Verify that the customer exists in the database.
            customers.findByEmail(email)
                    .orElseThrow(() ->
                            new UsernameNotFoundException(
                                    "Invalid credentials"
                            ));

            // Grant customer access using the configured password.
            return User.withUsername(email)
                    .password(encodedPassword)
                    .roles("CUSTOMER")
                    .build();
        };
    }

    /**
     * Configures stateless authentication, public React
     * resources and protected REST API endpoints.
     */
    @Bean
    public SecurityFilterChain security(HttpSecurity http)
            throws Exception {

        return http

                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        ))

                .authorizeHttpRequests(auth -> auth

                        // Protect all application REST APIs.
                        .requestMatchers(
                                "/api",
                                "/api/**"
                        )
                        .hasRole("CUSTOMER")

                        // Allow public React resources.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/",
                                "/index.html",
                                "/favicon.svg",
                                "/assets/**"
                        )
                        .permitAll()

                        // Allow React Router entry points.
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

                        // Deny unspecified endpoints.
                        .anyRequest()
                        .denyAll()
                )

                .httpBasic(basic -> {
                })

                .build();
    }
}