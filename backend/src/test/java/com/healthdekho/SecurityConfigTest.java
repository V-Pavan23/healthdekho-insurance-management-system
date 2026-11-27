
package com.healthdekho;

import com.healthdekho.config.SecurityConfig;
import com.healthdekho.entity.Customer;
import com.healthdekho.repository.Customers;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class SecurityConfigTest {

    private SecurityConfig securityConfig;

    private Customers customers;

    private PasswordEncoder encoder;

    private UserDetailsService userDetailsService;

    private static final String EMAIL =
            "customer@example.com";

    private static final String PASSWORD =
            "Demo@123";

    @BeforeEach
    void setUp() {

        securityConfig = new SecurityConfig();

        customers = mock(Customers.class);

        encoder = securityConfig.encoder();

        userDetailsService =
                securityConfig.users(customers);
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

    // AUTH-05: Load an active registered customer.
    @Test
    void shouldLoadActiveCustomer() {

        prepareActiveCustomer();

        UserDetails user =
                userDetailsService.loadUserByUsername(EMAIL);

        assertEquals(
                EMAIL,
                user.getUsername()
        );

        assertTrue(user.isEnabled());

        assertTrue(
                encoder.matches(
                        PASSWORD,
                        user.getPassword()
                )
        );

        verify(customers).findByEmail(EMAIL);
    }

    // AUTH-06: Assign the CUSTOMER role.
    @Test
    void shouldAssignCustomerRole() {

        prepareActiveCustomer();

        UserDetails user =
                userDetailsService.loadUserByUsername(EMAIL);

        assertEquals(
                1,
                user.getAuthorities().size()
        );

        assertTrue(
                user.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                "ROLE_CUSTOMER".equals(
                                        authority.getAuthority()
                                ))
        );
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
    }

    // AUTH-08: Reject inactive customer accounts.
    @Test
    void shouldRejectInactiveCustomer() {

        Customer customer = mock(Customer.class);

        when(customer.getStatus())
                .thenReturn("INACTIVE");

        when(customers.findByEmail(EMAIL))
                .thenReturn(Optional.of(customer));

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
    }

    // AUTH-09: Reject accounts with missing status.
    @Test
    void shouldRejectCustomerWithMissingStatus() {

        Customer customer = mock(Customer.class);

        when(customer.getStatus())
                .thenReturn(null);

        when(customers.findByEmail(EMAIL))
                .thenReturn(Optional.of(customer));

        assertThrows(
                UsernameNotFoundException.class,
                () -> userDetailsService
                        .loadUserByUsername(EMAIL)
        );
    }

    // AUTH-10: Authenticate valid customer credentials.
    @Test
    void shouldAuthenticateValidCredentials() {

        prepareActiveCustomer();

        DaoAuthenticationProvider provider =
                createAuthenticationProvider();

        Authentication authentication =
                provider.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                EMAIL,
                                PASSWORD
                        )
                );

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
                                "ROLE_CUSTOMER".equals(
                                        authority.getAuthority()
                                ))
        );
    }

    // AUTH-11: Reject authentication with an incorrect password.
    @Test
    void shouldRejectInvalidCredentials() {

        prepareActiveCustomer();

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

    // AUTH-13: Reject authentication for inactive customers.
    @Test
    void shouldRejectInactiveCustomerAuthentication() {

        Customer customer = mock(Customer.class);

        when(customer.getStatus())
                .thenReturn("INACTIVE");

        when(customers.findByEmail(EMAIL))
                .thenReturn(Optional.of(customer));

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

    // Shared active customer test data.
    private void prepareActiveCustomer() {

        Customer customer = mock(Customer.class);

        when(customer.getStatus())
                .thenReturn("ACTIVE");

        when(customer.getEmail())
                .thenReturn(EMAIL);

        when(customer.getPasswordHash())
                .thenReturn(encoder.encode(PASSWORD));

        when(customers.findByEmail(EMAIL))
                .thenReturn(Optional.of(customer));
    }

    // Configure database-backed authentication.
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
