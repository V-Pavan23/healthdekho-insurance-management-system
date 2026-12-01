
package com.healthdekho;

import com.healthdekho.dto.Registration;
import com.healthdekho.entity.Customer;
import com.healthdekho.entity.Product;
import com.healthdekho.entity.Policy;
import com.healthdekho.entity.Installment;

import com.healthdekho.repository.Customers;
import com.healthdekho.repository.Products;
import com.healthdekho.repository.Policies;
import com.healthdekho.repository.Installments;
import com.healthdekho.repository.Payments;
import com.healthdekho.repository.Items;

import com.healthdekho.service.PolicyService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.InjectMocks;
import org.mockito.ArgumentCaptor;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PolicyServiceBusinessTest {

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

    private Customer customer;
    private Product product;

    @BeforeEach
    void setUp() {

        customer = mock(Customer.class);
        product = mock(Product.class);
    }

    // FR1: Retrieve an existing customer.
    @Test
    void shouldRetrieveExistingCustomer() {

        String email = "test@example.com";

        when(customers.findByEmail(email))
                .thenReturn(Optional.of(customer));

        assertSame(customer, service.customer(email));

        verify(customers).findByEmail(email);
    }

    // FR1: Reject an unknown customer.
    @Test
    void shouldRejectUnknownCustomer() {

        when(customers.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.customer("unknown@example.com")
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatusCode()
        );

        assertEquals(
                "Customer not found",
                exception.getReason()
        );
    }

    // FR1: Exclude products already registered by the customer.
    @Test
    void shouldExcludeAlreadyRegisteredProducts() {

        Product registeredProduct = mock(Product.class);
        Product availableProduct = mock(Product.class);
        Policy registeredPolicy = mock(Policy.class);

        when(customer.getId()).thenReturn(1L);

        when(registeredProduct.getId()).thenReturn(10L);
        when(availableProduct.getId()).thenReturn(20L);

        when(registeredPolicy.getProduct())
                .thenReturn(registeredProduct);

        when(policies.findByCustomerId(1L))
                .thenReturn(List.of(registeredPolicy));

        when(products.findByActiveTrue())
                .thenReturn(List.of(
                        registeredProduct,
                        availableProduct
                ));

        List<Product> result = service.available(customer);

        assertEquals(1, result.size());
        assertSame(availableProduct, result.get(0));
    }

    // FR1: Return an empty dashboard for a new customer.
    @Test
    void shouldReturnEmptyRegisteredPolicies() {

        when(customer.getId()).thenReturn(1L);

        when(customers.findByEmail("test@example.com"))
                .thenReturn(Optional.of(customer));

        when(policies.findByCustomerId(1L))
                .thenReturn(List.of());

        assertTrue(
                service.getRegisteredPolicies(
                        "test@example.com"
                ).isEmpty()
        );
    }

    // FR3: Reject a nonexistent insurance product.
    @Test
    void shouldRejectUnavailableProduct() {

        when(products.findById(10L))
                .thenReturn(Optional.empty());

        Registration registration = new Registration(
                10L,
                LocalDate.now(),
                null
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.register(customer, registration)
        );

        assertEquals(
                "Product unavailable",
                exception.getReason()
        );

        verifyNoInteractions(policies, installments);
    }

    // FR3: Reject an inactive insurance product.
    @Test
    void shouldRejectInactiveProduct() {

        when(products.findById(10L))
                .thenReturn(Optional.of(product));

        when(product.isActive()).thenReturn(false);

        Registration registration = new Registration(
                10L,
                LocalDate.now(),
                null
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.register(customer, registration)
        );

        assertEquals(
                "Product unavailable",
                exception.getReason()
        );

        verifyNoInteractions(policies, installments);
    }

    // FR3: Prevent duplicate policy registration.
    @Test
    void shouldRejectDuplicateRegistration() {

        prepareActiveProduct();

        when(policies.existsByCustomerIdAndProductId(1L, 10L))
                .thenReturn(true);

        Registration registration = new Registration(
                10L,
                LocalDate.now(),
                null
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.register(customer, registration)
        );

        assertEquals(
                "Already registered",
                exception.getReason()
        );

        verify(policies, never()).save(any(Policy.class));
        verifyNoInteractions(installments);
    }

    // FR3: Reject a policy start date in the past.
    @Test
    void shouldRejectPastStartDate() {

        prepareActiveProduct();

        when(customer.getDateOfBirth())
                .thenReturn(LocalDate.now().minusYears(30));

        Registration registration = new Registration(
                10L,
                LocalDate.now().minusDays(1),
                null
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.register(customer, registration)
        );

        assertEquals("Invalid dates", exception.getReason());

        verify(policies, never()).save(any(Policy.class));
    }

    // FR3: Reject a future customer date of birth.
    @Test
    void shouldRejectFutureDateOfBirth() {

        prepareActiveProduct();

        when(customer.getDateOfBirth())
                .thenReturn(LocalDate.now().plusDays(1));

        Registration registration = new Registration(
                10L,
                LocalDate.now(),
                null
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.register(customer, registration)
        );

        assertEquals("Invalid dates", exception.getReason());

        verify(policies, never()).save(any(Policy.class));
    }

    // FR3: Reject a customer below the minimum entry age.
    @Test
    void shouldRejectUnderageCustomer() {

        prepareActiveProduct();

        when(customer.getDateOfBirth())
                .thenReturn(LocalDate.now().minusYears(15));

        when(product.getMinEntryAge()).thenReturn(18);

        Registration registration = new Registration(
                10L,
                LocalDate.now(),
                null
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.register(customer, registration)
        );

        assertEquals("Age not eligible", exception.getReason());

        verify(policies, never()).save(any(Policy.class));
    }

    // FR3: Reject a customer above the maximum entry age.
    @Test
    void shouldRejectCustomerAboveMaximumAge() {

        prepareActiveProduct();

        when(customer.getDateOfBirth())
                .thenReturn(LocalDate.now().minusYears(70));

        when(product.getMinEntryAge()).thenReturn(18);
        when(product.getMaxEntryAge()).thenReturn(60);

        Registration registration = new Registration(
                10L,
                LocalDate.now(),
                null
        );

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.register(customer, registration)
        );

        assertEquals("Age not eligible", exception.getReason());

        verify(policies, never()).save(any(Policy.class));
    }

    // FR3: Reject an unsupported premium frequency.
    @Test
    void shouldRejectInvalidPremiumFrequency() {

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> PolicyService.months("WEEKLY")
        );

        assertEquals(
                "Invalid premium frequency",
                exception.getReason()
        );
    }

    // FR3: Reject an invalid policy term.
  // FR3: Reject a non-positive policy term.
@Test
void shouldRejectInvalidPolicyTerm() {

    prepareEligibleCustomer();

    when(product.getPremiumFrequency())
            .thenReturn("QUARTERLY");

    when(product.getTermMonths())
            .thenReturn(0);

    Registration registration = new Registration(
            10L,
            LocalDate.now(),
            null
    );

    ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> service.register(customer, registration)
    );

    assertEquals(
            "Invalid product terms",
            exception.getReason()
    );

    verify(policies, never()).save(any(Policy.class));

    verifyNoInteractions(installments);
}

   

    // FR3: Register a valid policy and generate installments.
    // FR3: Register a valid policy and generate installments.
@Test
void shouldRegisterPolicyAndGenerateInstallments() {

    prepareEligibleCustomer();

    when(product.getPremiumFrequency())
            .thenReturn("QUARTERLY");

    when(product.getPolicyTermYears())
            .thenReturn(1);

    when(product.getTermMonths())
            .thenReturn(12);

    when(product.getPremiumAmount())
            .thenReturn(new BigDecimal("7500.00"));

    when(product.getSumInsured())
            .thenReturn(new BigDecimal("1500000.00"));

    LocalDate startDate = LocalDate.now();

    Registration registration = new Registration(
            10L,
            startDate,
            null
    );

    Policy policy = service.register(
            customer,
            registration
    );

    // Verify the generated policy number.
    assertNotNull(policy.getPolicyNumber());

    assertTrue(
            policy.getPolicyNumber().startsWith("HDP-")
    );

    assertTrue(
            policy.getPolicyNumber().length() <= 40
    );

    // Verify policy status and stored duration.
    assertEquals("ACTIVE", policy.getStatus());

    assertEquals(1, policy.getPolicyTermYears());

    assertEquals(12, policy.getTermMonths());

    // Verify policy start and maturity dates.
    assertEquals(
            startDate,
            policy.getStartDate()
    );

    assertEquals(
            startDate.plusYears(1),
            policy.getMaturityDate()
    );

    // Verify the stored premium and coverage.
    assertEquals(
            new BigDecimal("7500.00"),
            policy.getPremiumAmount()
    );

    assertEquals(
            new BigDecimal("1500000.00"),
            policy.getSumInsured()
    );

    assertEquals(
            "QUARTERLY",
            policy.getPremiumFrequency()
    );

    assertEquals(
            new BigDecimal("30000.00"),
            policy.getTotalPremiumPayable()
    );

    assertSame(customer, policy.getCustomer());

    assertSame(product, policy.getProduct());

    verify(policies).save(policy);

    // Capture generated premium installments.
    ArgumentCaptor<Installment> captor =
            ArgumentCaptor.forClass(Installment.class);

    verify(installments, times(4))
            .save(captor.capture());

    List<Installment> schedule =
            captor.getAllValues();

    assertEquals(4, schedule.size());

    // Verify the complete quarterly installment schedule.
    for (int index = 0; index < schedule.size(); index++) {

        Installment installment = schedule.get(index);

        assertEquals(
                index + 1,
                installment.getInstallmentNumber()
        );

        assertEquals(
                startDate.plusMonths(index * 3L),
                installment.getDueDate()
        );

        assertEquals(
                installment.getDueDate().plusMonths(1),
                installment.getGracePeriodEndDate()
        );

        assertEquals(
                new BigDecimal("7500.00"),
                installment.getScheduledAmount()
        );

        assertEquals(
                0,
                installment.getPaidAmount().signum()
        );

        assertEquals(
                0,
                installment.getPenalty().signum()
        );

        assertEquals(
                "PENDING",
                installment.getPaymentStatus()
        );

        assertSame(
                policy,
                installment.getPolicy()
        );
    }
}




    // FR1/FR5: Retrieve only a policy owned by the customer.
    @Test
    void shouldRetrieveOwnedPolicy() {

        Policy policy = mock(Policy.class);

        when(customer.getId()).thenReturn(1L);

        when(policies.findByPolicyNumberAndCustomerId(
                "HDP-001", 1L))
                .thenReturn(Optional.of(policy));

        assertSame(
                policy,
                service.get(customer, "HDP-001")
        );
    }

    // FR1/FR5: Prevent access to an unavailable or unowned policy.
    @Test
    void shouldRejectUnownedPolicy() {

        when(customer.getId()).thenReturn(1L);

        when(policies.findByPolicyNumberAndCustomerId(
                "HDP-002", 1L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.get(customer, "HDP-002")
        );

        assertEquals(
                HttpStatus.NOT_FOUND,
                exception.getStatusCode()
        );

        assertEquals(
                "Policy not found",
                exception.getReason()
        );
    }

    @Test
    void shouldRejectRecommendationFromAnotherCustomer() {
        prepareEligibleCustomer();
        when(product.getPremiumFrequency()).thenReturn("QUARTERLY");
        when(product.getPolicyTermYears()).thenReturn(1);
        when(product.getTermMonths()).thenReturn(12);
        when(product.getPremiumAmount()).thenReturn(new BigDecimal("7500.00"));
        when(product.getSumInsured()).thenReturn(new BigDecimal("1500000.00"));
        when(items.findByIdAndCustomerId(90L, 1L)).thenReturn(Optional.empty());

        Registration registration = new Registration(10L, LocalDate.now(), 90L);
        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.register(customer, registration)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        assertEquals("Invalid recommendation", exception.getReason());
        verify(items).findByIdAndCustomerId(90L, 1L);
    }

    // Shared setup for active insurance products.
    private void prepareActiveProduct() {

        when(customer.getId()).thenReturn(1L);
        when(product.getId()).thenReturn(10L);
        when(product.isActive()).thenReturn(true);

        when(products.findById(10L))
                .thenReturn(Optional.of(product));
    }

    // Shared setup for age-eligible customers.
    private void prepareEligibleCustomer() {

        prepareActiveProduct();

        when(customer.getDateOfBirth())
                .thenReturn(LocalDate.now().minusYears(30));

        when(product.getMinEntryAge()).thenReturn(18);
        when(product.getMaxEntryAge()).thenReturn(60);
    }
}
