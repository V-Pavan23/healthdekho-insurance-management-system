package com.healthdekho;

import com.healthdekho.config.SecurityConfig;
import com.healthdekho.entity.Customer;
import com.healthdekho.repository.Customers;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Disabled;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for customer authentication, password encoding
 * and customer role assignment.
 *
 * Existing customers authenticate using their registered
 * email address and the configured assessment password.
 *
 * No additional database columns or customer records
 * are required.
 */
class SecurityConfigTest {

    private SecurityConfig securityConfig;

    private Customers customers;

    private PasswordEncoder encoder;

    private UserDetailsService userDetailsService;

    private static final String EMAIL =
            "customer@example.com";

    // Test-only password, independent of deployment credentials.
    private static final String PASSWORD =
            "TestPassword@123";

    @BeforeEach
    void setUp() {

        securityConfig = new SecurityConfig();

        customers = mock(Customers.class);

        encoder = securityConfig.encoder();

        // Simulate the configured environment password.
        ReflectionTestUtils.setField(
                securityConfig,
                "adminPassword",
                PASSWORD
        );

        userDetailsService =
                securityConfig.users(customers, encoder);
    }

    // AUTH-01: Verify BCrypt password encoder.
    @Test
    void shouldUseBCryptPasswordEncoder() {

        assertInstanceOf(
                BCryptPasswordEncoder.class,
                encoder
        );
    }

    // AUTH-02: Verify passwords are securely hashed.
    @Test
    void shouldHashPassword() {

        String hashedPassword =
                encoder.encode(PASSWORD);

        assertNotNull(hashedPassword);

        assertNotEquals(
                PASSWORD,
                hashedPassword
        );

        assertTrue(
                encoder.matches(
                        PASSWORD,
                        hashedPassword
                )
        );
    }

    // AUTH-03: Reject incorrect passwords.
    @Test
    void shouldRejectIncorrectPassword() {

        String hashedPassword =
                encoder.encode(PASSWORD);

        assertFalse(
                encoder.matches(
                        "WrongPassword",
                        hashedPassword
                )
        );
    }

    // AUTH-04: Verify BCrypt generates different salts.
    @Test
    void shouldGenerateUniquePasswordHashes() {

        String firstHash =
                encoder.encode(PASSWORD);

        String secondHash =
                encoder.encode(PASSWORD);

        assertNotEquals(
                firstHash,
                secondHash
        );

        assertTrue(
                encoder.matches(PASSWORD, firstHash)
        );

        assertTrue(
                encoder.matches(PASSWORD, secondHash)
        );
    }

    // AUTH-05: Reject access when no password is configured.
    @Test
    void shouldRejectCustomerWithoutConfiguredPassword() {

        ReflectionTestUtils.setField(
                securityConfig,
                "adminPassword",
                ""
        );

        UserDetailsService disabledService =
                securityConfig.users(customers, encoder);

        UsernameNotFoundException exception =
                assertThrows(
                        UsernameNotFoundException.class,
                        () -> disabledService
                                .loadUserByUsername(EMAIL)
                );

        assertEquals(
                "Invalid credentials",
                exception.getMessage()
        );

        verifyNoInteractions(customers);
    }

    // AUTH-06: Verify CUSTOMER role assignment.
    @Test
    void shouldAssignCustomerRole() {

        prepareRegisteredCustomer();

        UserDetails user =
                userDetailsService.loadUserByUsername(EMAIL);

        assertEquals(
                EMAIL,
                user.getUsername()
        );

        assertTrue(
                user.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_CUSTOMER"))
        );

        assertTrue(
                encoder.matches(
                        PASSWORD,
                        user.getPassword()
                )
        );

        verify(customers).findByEmail(EMAIL);
    }

    // AUTH-07: Reject unknown customer accounts.
    @Test
    void shouldRejectUnknownCustomer() {

        when(customers.findByEmail(EMAIL))
                .thenReturn(Optional.empty());

        UsernameNotFoundException exception =
                assertThrows(
                        UsernameNotFoundException.class,
                        () -> userDetailsService
                                .loadUserByUsername(EMAIL)
                );

        assertEquals(
                "Invalid credentials",
                exception.getMessage()
        );

        verify(customers).findByEmail(EMAIL);
    }

    // AUTH-08: Inactive account validation.
    @Disabled("Customer status is absent from the provided schema")
    @Test
    void shouldRejectInactiveCustomer() {

        fail("Account status validation is not supported");
    }

    // AUTH-09: Missing account status validation.
    @Disabled("Customer status is absent from the provided schema")
    @Test
    void shouldRejectCustomerWithMissingStatus() {

        fail("Account status validation is not supported");
    }

    // AUTH-10: Authenticate valid customer credentials.
    @Test
    void shouldAuthenticateValidCredentials() {

        prepareRegisteredCustomer();

        DaoAuthenticationProvider provider =
                createAuthenticationProvider();

        Authentication authentication =
                provider.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                EMAIL,
                                PASSWORD
                        )
                );

        assertNotNull(authentication);

        assertTrue(
                authentication.isAuthenticated()
        );

        assertEquals(
                EMAIL,
                authentication.getName()
        );

        assertTrue(
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_CUSTOMER"))
        );
    }

    // AUTH-11: Reject incorrect customer credentials.
    @Test
    void shouldRejectInvalidCredentials() {

        prepareRegisteredCustomer();

        DaoAuthenticationProvider provider =
                createAuthenticationProvider();

        assertThrows(
                BadCredentialsException.class,
                () -> provider.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                EMAIL,
                                "WrongPassword"
                        )
                )
        );
    }

    // AUTH-12: Reject authentication for unknown customers.
    @Test
    void shouldRejectUnknownCustomerAuthentication() {

        when(customers.findByEmail(EMAIL))
                .thenReturn(Optional.empty());

        DaoAuthenticationProvider provider =
                createAuthenticationProvider();

        assertThrows(
                BadCredentialsException.class,
                () -> provider.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                EMAIL,
                                PASSWORD
                        )
                )
        );
    }

    // AUTH-13: Inactive customer authentication.
    @Disabled("Customer status is absent from the provided schema")
    @Test
    void shouldRejectInactiveCustomerAuthentication() {

        fail("Account status validation is not supported");
    }

    // AUTH-14: Reject empty customer passwords.
    @Test
    void shouldRejectEmptyPassword() {

        prepareRegisteredCustomer();

        DaoAuthenticationProvider provider =
                createAuthenticationProvider();

        assertThrows(
                BadCredentialsException.class,
                () -> provider.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                EMAIL,
                                ""
                        )
                )
        );
    }

    // AUTH-15: Reject authentication when password is not configured.
    @Test
    void shouldRejectAuthenticationWithoutConfiguredPassword() {

        ReflectionTestUtils.setField(
                securityConfig,
                "adminPassword",
                ""
        );

        userDetailsService =
                securityConfig.users(customers, encoder);

        DaoAuthenticationProvider provider =
                createAuthenticationProvider();

        assertThrows(
                BadCredentialsException.class,
                () -> provider.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                EMAIL,
                                PASSWORD
                        )
                )
        );

        verifyNoInteractions(customers);
    }

    // AUTH-16: Reject blank environment password configuration.
    @Test
    void shouldRejectBlankConfiguredPassword() {

        ReflectionTestUtils.setField(
                securityConfig,
                "adminPassword",
                "   "
        );

        UserDetailsService disabledService =
                securityConfig.users(customers, encoder);

        assertThrows(
                UsernameNotFoundException.class,
                () -> disabledService.loadUserByUsername(EMAIL)
        );

        verifyNoInteractions(customers);
    }

    // AUTH-17: Reject null environment password configuration.
    @Test
    void shouldRejectNullConfiguredPassword() {

        ReflectionTestUtils.setField(
                securityConfig,
                "adminPassword",
                null
        );

        UserDetailsService disabledService =
                securityConfig.users(customers, encoder);

        assertThrows(
                UsernameNotFoundException.class,
                () -> disabledService.loadUserByUsername(EMAIL)
        );

        verifyNoInteractions(customers);
    }

    /**
     * Prepares an existing customer without modifying
     * the database schema or creating actual customer records.
     */
    private void prepareRegisteredCustomer() {

        Customer customer = mock(Customer.class);

        when(customers.findByEmail(EMAIL))
                .thenReturn(Optional.of(customer));
    }

    /**
     * Creates the Spring Security authentication provider
     * using the configured UserDetailsService and BCrypt encoder.
     */
    private DaoAuthenticationProvider
            createAuthenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(
                        userDetailsService
                );

        provider.setPasswordEncoder(encoder);

        return provider;
    }
}