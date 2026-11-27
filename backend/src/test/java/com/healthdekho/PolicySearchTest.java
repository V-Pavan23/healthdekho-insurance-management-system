
package com.healthdekho;

import com.healthdekho.entity.Customer;
import com.healthdekho.entity.Policy;
import com.healthdekho.repository.Customers;
import com.healthdekho.repository.Products;
import com.healthdekho.repository.Policies;
import com.healthdekho.repository.Installments;
import com.healthdekho.repository.Payments;
import com.healthdekho.repository.Items;
import com.healthdekho.service.PolicyService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PolicySearchTest {

    @Mock
    private Customers customers;

    @Mock
    private Products products;

    @Mock
    private Policies policies;

    @Mock
    private Installments installments;

    @Mock
    private Payments payments;

    @Mock
    private Items items;

    @InjectMocks
    private PolicyService service;

    // SEA-01: Reject missing search criteria.
    @Test
    void shouldRejectMissingSearchCriteria() {

        Customer customer = mock(Customer.class);

        assertInvalidSearch(
                customer, null, null, null
        );

        verifyNoInteractions(policies);
    }

    // SEA-02: Reject blank search criteria.
    @Test
    void shouldRejectBlankSearchCriteria() {

        Customer customer = mock(Customer.class);

        assertInvalidSearch(
                customer, "   ", "   ", null
        );

        verifyNoInteractions(policies);
    }

    // SEA-03: Reject DOB without policy number.
    @Test
    void shouldRejectDateOfBirthWithoutPolicyNumber() {

        Customer customer = mock(Customer.class);

        assertInvalidSearch(
                customer,
                null,
                null,
                LocalDate.now().minusYears(30)
        );

        verifyNoInteractions(policies);
    }

    // SEA-04: Reject customer name combined with DOB.
    @Test
    void shouldRejectCustomerNameWithDateOfBirth() {

        Customer customer = mock(Customer.class);

        assertInvalidSearch(
                customer,
                null,
                "Test Customer",
                LocalDate.now().minusYears(30)
        );

        verifyNoInteractions(policies);
    }

    // SEA-05: Reject conflicting search criteria.
    @Test
    void shouldRejectConflictingSearchCriteria() {

        Customer customer = mock(Customer.class);

        assertInvalidSearch(
                customer,
                "HDP-001",
                "Test Customer",
                null
        );

        verifyNoInteractions(policies);
    }

    // SEA-06: Reject future date of birth.
    @Test
    void shouldRejectFutureDateOfBirth() {

        Customer customer = mock(Customer.class);

        assertInvalidSearch(
                customer,
                "HDP-001",
                null,
                LocalDate.now().plusDays(1)
        );

        verifyNoInteractions(policies);
    }

    // SEA-07: Search using policy number.
    @Test
    void shouldSearchByPolicyNumber() {

        Customer customer = createCustomer();

        PageRequest pageRequest = createPageRequest(0);

        when(policies.findByCustomerIdAndPolicyNumber(
                1L, "HDP-001", pageRequest))
                .thenReturn(Page.<Policy>empty(pageRequest));

        assertTrue(
                service.search(
                        customer,
                        "HDP-001",
                        null,
                        null,
                        0
                ).isEmpty()
        );

        verify(policies).findByCustomerIdAndPolicyNumber(
                1L, "HDP-001", pageRequest
        );
    }

    // SEA-08: Search using customer name.
    @Test
    void shouldSearchByCustomerName() {

        Customer customer = createCustomer();

        PageRequest pageRequest = createPageRequest(0);

        when(policies
                .findByCustomerIdAndCustomerFullNameContainingIgnoreCase(
                        1L, "Test Customer", pageRequest))
                .thenReturn(Page.<Policy>empty(pageRequest));

        assertTrue(
                service.search(
                        customer,
                        null,
                        "Test Customer",
                        null,
                        0
                ).isEmpty()
        );

        verify(policies)
                .findByCustomerIdAndCustomerFullNameContainingIgnoreCase(
                        1L, "Test Customer", pageRequest
                );
    }

    // SEA-09: Search using policy number and DOB.
    @Test
    void shouldSearchByPolicyNumberAndDateOfBirth() {

        Customer customer = createCustomer();

        LocalDate dob = LocalDate.of(1990, 4, 15);

        PageRequest pageRequest = createPageRequest(0);

        when(policies
                .findByCustomerIdAndPolicyNumberAndCustomerDateOfBirth(
                        1L, "HDP-001", dob, pageRequest))
                .thenReturn(Page.<Policy>empty(pageRequest));

        assertTrue(
                service.search(
                        customer,
                        "HDP-001",
                        null,
                        dob,
                        0
                ).isEmpty()
        );

        verify(policies)
                .findByCustomerIdAndPolicyNumberAndCustomerDateOfBirth(
                        1L, "HDP-001", dob, pageRequest
                );
    }

    // SEA-10: Trim whitespace from policy number.
    @Test
    void shouldTrimPolicyNumber() {

        Customer customer = createCustomer();

        PageRequest pageRequest = createPageRequest(0);

        when(policies.findByCustomerIdAndPolicyNumber(
                1L, "HDP-001", pageRequest))
                .thenReturn(Page.<Policy>empty(pageRequest));

        service.search(
                customer,
                "  HDP-001  ",
                null,
                null,
                0
        );

        verify(policies).findByCustomerIdAndPolicyNumber(
                1L, "HDP-001", pageRequest
        );
    }

    // SEA-11: Trim whitespace from customer name.
    @Test
    void shouldTrimCustomerName() {

        Customer customer = createCustomer();

        PageRequest pageRequest = createPageRequest(0);

        when(policies
                .findByCustomerIdAndCustomerFullNameContainingIgnoreCase(
                        1L, "Test Customer", pageRequest))
                .thenReturn(Page.<Policy>empty(pageRequest));

        service.search(
                customer,
                null,
                "  Test Customer  ",
                null,
                0
        );

        verify(policies)
                .findByCustomerIdAndCustomerFullNameContainingIgnoreCase(
                        1L, "Test Customer", pageRequest
                );
    }

    // SEA-12: Verify pagination configuration.
    @Test
    void shouldSupportPagination() {

        Customer customer = createCustomer();

        PageRequest pageRequest = createPageRequest(2);

        when(policies.findByCustomerIdAndPolicyNumber(
                1L, "HDP-001", pageRequest))
                .thenReturn(Page.<Policy>empty(pageRequest));

        var result = service.search(
                customer,
                "HDP-001",
                null,
                null,
                2
        );

        assertEquals(2, result.getNumber());
        assertEquals(20, result.getSize());

        verify(policies).findByCustomerIdAndPolicyNumber(
                1L, "HDP-001", pageRequest
        );
    }

    // SEA-13: Normalize negative page numbers to zero.
    @Test
    void shouldNormalizeNegativePageNumber() {

        Customer customer = createCustomer();

        PageRequest pageRequest = createPageRequest(0);

        when(policies.findByCustomerIdAndPolicyNumber(
                1L, "HDP-001", pageRequest))
                .thenReturn(Page.<Policy>empty(pageRequest));

        var result = service.search(
                customer,
                "HDP-001",
                null,
                null,
                -1
        );

        assertEquals(0, result.getNumber());

        verify(policies).findByCustomerIdAndPolicyNumber(
                1L, "HDP-001", pageRequest
        );
    }

    // SEA-14: Restrict search to authenticated customer ID.
    @Test
    void shouldRestrictSearchToAuthenticatedCustomer() {

        Customer customer = mock(Customer.class);

        when(customer.getId()).thenReturn(2L);

        PageRequest pageRequest = createPageRequest(0);

        when(policies.findByCustomerIdAndPolicyNumber(
                2L, "HDP-001", pageRequest))
                .thenReturn(Page.<Policy>empty(pageRequest));

        assertTrue(
                service.search(
                        customer,
                        "HDP-001",
                        null,
                        null,
                        0
                ).isEmpty()
        );

        verify(policies).findByCustomerIdAndPolicyNumber(
                2L, "HDP-001", pageRequest
        );

        verifyNoMoreInteractions(policies);
    }

    // Shared customer test data.
    private Customer createCustomer() {

        Customer customer = mock(Customer.class);

        when(customer.getId()).thenReturn(1L);

        return customer;
    }

    // Shared pagination configuration.
    private PageRequest createPageRequest(int page) {

        return PageRequest.of(
                page,
                20,
                Sort.by("id")
        );
    }

    // Shared validation assertion.
    private void assertInvalidSearch(
            Customer customer,
            String policyNumber,
            String customerName,
            LocalDate dob
    ) {

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.search(
                        customer,
                        policyNumber,
                        customerName,
                        dob,
                        0
                )
        );

        assertEquals(
                HttpStatus.BAD_REQUEST,
                exception.getStatusCode()
        );

        assertEquals(
                "Use policy number, customer name, "
                        + "or policy number and DOB",
                exception.getReason()
        );
    }
}
