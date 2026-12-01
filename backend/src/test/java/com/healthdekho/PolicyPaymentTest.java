package com.healthdekho;

import com.healthdekho.dto.Detail;
import com.healthdekho.dto.PaymentLine;
import com.healthdekho.dto.PaymentRequest;

import com.healthdekho.entity.Customer;
import com.healthdekho.entity.Product;
import com.healthdekho.entity.Policy;
import com.healthdekho.entity.Installment;
import com.healthdekho.entity.Payment;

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
import org.mockito.ArgumentCaptor;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for premium payment processing.
 *
 * Validates payment methods, installment ownership,
 * duplicate transactions, partial payments, overdue
 * penalties and payment allocation according to
 * the shared RDS database schema.
 */
@ExtendWith(MockitoExtension.class)
class PolicyPaymentTest {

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

    private static final UUID REQUEST_ID =
            UUID.fromString(
                    "123e4567-e89b-12d3-a456-426614174000"
            );

    // PAY-01: Reject unsupported payment methods.
    @Test
    void shouldRejectInvalidPaymentMethod() {

        Policy policy = mock(Policy.class);

        PaymentRequest request = mock(PaymentRequest.class);

        when(request.paymentMethod()).thenReturn("CASH");

        assertInvalidPayment(
                policy,
                request,
                "Invalid payment method"
        );

        verifyNoInteractions(installments, payments);
    }

    // PAY-02: Reject an installment that does not exist.
    @Test
    void shouldRejectUnknownInstallment() {

        Policy policy = mock(Policy.class);

        PaymentRequest request = createRequest("500.00");

        when(installments.locked(1L))
                .thenReturn(Optional.empty());

        assertInvalidPayment(
                policy,
                request,
                "Invalid installment"
        );

        verifyNoInteractions(payments);
    }

    // PAY-03: Reject an installment belonging to another policy.
    @Test
    void shouldRejectInstallmentFromAnotherPolicy() {

        Policy policy = createPolicy();

        Policy anotherPolicy = mock(Policy.class);

        when(anotherPolicy.getId()).thenReturn(200L);

        Installment installment = new Installment();

        installment.setId(1L);
        installment.setPolicy(anotherPolicy);

        when(installments.locked(1L))
                .thenReturn(Optional.of(installment));

        assertInvalidPayment(
                policy,
                createRequest("500.00"),
                "Invalid installment"
        );

        verifyNoInteractions(payments);
    }

    // PAY-04: Prevent duplicate payment transactions.
    @Test
    void shouldRejectDuplicatePaymentTransaction() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().plusDays(10)
        );

        when(installments.locked(1L))
                .thenReturn(Optional.of(installment));

        when(payments.existsByTransactionReference(
                transactionReference()))
                .thenReturn(true);

        assertInvalidPayment(
                policy,
                createRequest("500.00"),
                "Payment request already processed"
        );

        verify(payments, never())
                .save(any(Payment.class));

        assertEquals(
                BigDecimal.ZERO,
                installment.getPaidAmount()
        );
    }

    // PAY-05: Reject zero payment amounts.
    @Test
    void shouldRejectZeroPayment() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().plusDays(10)
        );

        when(installments.locked(1L))
                .thenReturn(Optional.of(installment));

        assertInvalidPayment(
                policy,
                createRequest("0.00"),
                "Payment exceeds outstanding or is invalid"
        );

        verify(payments, never())
                .save(any(Payment.class));
    }

    // PAY-06: Reject negative payment amounts.
    @Test
    void shouldRejectNegativePayment() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().plusDays(10)
        );

        when(installments.locked(1L))
                .thenReturn(Optional.of(installment));

        assertInvalidPayment(
                policy,
                createRequest("-100.00"),
                "Payment exceeds outstanding or is invalid"
        );

        verify(payments, never())
                .save(any(Payment.class));
    }

    // PAY-07: Prevent payments exceeding outstanding balance.
    @Test
    void shouldRejectOverpayment() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().plusDays(10)
        );

        when(installments.locked(1L))
                .thenReturn(Optional.of(installment));

        assertInvalidPayment(
                policy,
                createRequest("1500.00"),
                "Payment exceeds outstanding or is invalid"
        );

        verify(payments, never())
                .save(any(Payment.class));

        assertEquals(
                BigDecimal.ZERO,
                installment.getPaidAmount()
        );
    }

    // PAY-08: Process a valid partial premium payment.
    @Test
    void shouldProcessPartialPayment() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().plusDays(10)
        );

        preparePaymentDetails(policy, installment);

        Detail result = service.pay(
                policy,
                createRequest("500.00")
        );

        assertNotNull(result);

        assertEquals(
                new BigDecimal("500.00"),
                installment.getPaidAmount()
        );

        assertEquals(
                new BigDecimal("750.00"),
                PolicyService.outstanding(installment)
        );

        assertEquals(
                "PARTIALLY_PAID",
                installment.getPaymentStatus()
        );

        Payment payment = capturePayment();

        assertEquals(
                new BigDecimal("500.00"),
                payment.getPremiumPaid()
        );

        assertEquals(
                0,
                payment.getPenaltyPaid().signum()
        );

        assertEquals(
                new BigDecimal("500.00"),
                payment.getAmountPaid()
        );

        assertEquals(
                transactionReference(),
                payment.getTransactionReference()
        );

        assertEquals(
                "UPI",
                payment.getPaymentMethod()
        );

        assertSame(
                installment,
                payment.getInstallment()
        );
    }

    @Test
    void shouldProcessTwoInstallmentsInOneRequest() {
        Policy policy = createPolicy();
        LocalDate dueDate = LocalDate.now().plusDays(10);
        Installment first = createInstallment(policy, dueDate);
        Installment second = createInstallment(policy, dueDate.plusMonths(1));
        second.setId(2L);
        second.setInstallmentNumber(2);
        preparePaymentDetails(policy, first);
        when(installments.locked(2L)).thenReturn(Optional.of(second));
        when(installments.findByPolicyIdOrderByInstallmentNumber(100L))
                .thenReturn(List.of(first, second));

        Detail detail = service.pay(policy, new PaymentRequest(
                REQUEST_ID,
                List.of(new PaymentLine(2L, new BigDecimal("200.00")),
                        new PaymentLine(1L, new BigDecimal("100.00"))),
                "UPI"
        ));

        assertEquals(2, detail.installments().size());
        assertEquals(new BigDecimal("100.00"), first.getPaidAmount());
        assertEquals(new BigDecimal("200.00"), second.getPaidAmount());
        verify(payments).save(argThat(payment ->
                payment.getInstallment() == first
                        && payment.getTransactionReference().equals("TXN-" + REQUEST_ID + "-1")));
        verify(payments).save(argThat(payment ->
                payment.getInstallment() == second
                        && payment.getTransactionReference().equals("TXN-" + REQUEST_ID + "-2")));
    }

    // PAY-09: Process complete premium settlement.
    @Test
    void shouldProcessFullPayment() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().plusDays(10)
        );

        preparePaymentDetails(policy, installment);

        Detail result = service.pay(
                policy,
                createRequest("1250.00")
        );

        assertNotNull(result);

        assertEquals(
                new BigDecimal("1250.00"),
                installment.getPaidAmount()
        );

        assertEquals(
                0,
                PolicyService.outstanding(installment).signum()
        );

        assertEquals(
                "PAID",
                installment.getPaymentStatus()
        );

        Payment payment = capturePayment();

        assertEquals(
                new BigDecimal("1250.00"),
                payment.getPremiumPaid()
        );

        assertEquals(
                0,
                payment.getPenaltyPaid().signum()
        );

        assertEquals(
                new BigDecimal("1250.00"),
                payment.getAmountPaid()
        );
    }

    // PAY-10: Apply overdue penalty during payment processing.
    @Test
    void shouldApplyOverduePenaltyDuringPayment() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().minusDays(1)
        );

        preparePaymentDetails(policy, installment);

        service.pay(
                policy,
                createRequest("500.00")
        );

        assertEquals(
                new BigDecimal("125.00"),
                installment.getPenalty()
        );

        assertEquals(
                new BigDecimal("500.00"),
                installment.getPaidAmount()
        );

        assertEquals(
                new BigDecimal("875.00"),
                PolicyService.outstanding(installment)
        );

        assertEquals(
                "OVERDUE",
                installment.getPaymentStatus()
        );

        Payment payment = capturePayment();

        assertEquals(
                new BigDecimal("375.00"),
                payment.getPremiumPaid()
        );

        assertEquals(
                new BigDecimal("125.00"),
                payment.getPenaltyPaid()
        );

        assertEquals(
                new BigDecimal("500.00"),
                payment.getAmountPaid()
        );

        assertTrue(
                payment.getPremiumPaid().signum() > 0
        );
    }

    // PAY-11: Settle overdue premium including penalty.
    @Test
    void shouldSettleOverduePremiumAndPenalty() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().minusDays(1)
        );

        preparePaymentDetails(policy, installment);

        service.pay(
                policy,
                createRequest("1375.00")
        );

        assertEquals(
                new BigDecimal("125.00"),
                installment.getPenalty()
        );

        assertEquals(
                new BigDecimal("1375.00"),
                installment.getPaidAmount()
        );

        assertEquals(
                0,
                PolicyService.outstanding(installment).signum()
        );

        assertEquals(
                "PAID",
                installment.getPaymentStatus()
        );

        Payment payment = capturePayment();

        assertEquals(
                new BigDecimal("1250.00"),
                payment.getPremiumPaid()
        );

        assertEquals(
                new BigDecimal("125.00"),
                payment.getPenaltyPaid()
        );

        assertEquals(
                new BigDecimal("1375.00"),
                payment.getAmountPaid()
        );
    }

    // PAY-12: Preserve positive premium during a small overdue payment.
    @Test
    void shouldPreservePositivePremiumDuringPenaltyPayment() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().minusDays(1)
        );

        preparePaymentDetails(policy, installment);

        service.pay(
                policy,
                createRequest("50.00")
        );

        Payment payment = capturePayment();

        assertEquals(
                new BigDecimal("0.01"),
                payment.getPremiumPaid()
        );

        assertEquals(
                new BigDecimal("49.99"),
                payment.getPenaltyPaid()
        );

        assertEquals(
                new BigDecimal("50.00"),
                payment.getAmountPaid()
        );

        assertEquals(
                new BigDecimal("1325.00"),
                PolicyService.outstanding(installment)
        );
    }

    // PAY-13: Account for previously paid premium and penalty.
    @Test
    void shouldAccountForExistingPaymentHistory() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().minusDays(1)
        );

        installment.setPenalty(
                new BigDecimal("125.00")
        );

        installment.setPaidAmount(
                new BigDecimal("500.00")
        );

        Payment previousPayment = new Payment();

        previousPayment.setInstallment(installment);

        previousPayment.setPremiumPaid(
                new BigDecimal("375.00")
        );

        previousPayment.setPenaltyPaid(
                new BigDecimal("125.00")
        );

        preparePaymentDetails(policy, installment);

        when(payments
                .findByInstallmentPolicyIdOrderByCreatedAtDesc(100L))
                .thenReturn(List.of(previousPayment));

        service.pay(
                policy,
                createRequest("875.00")
        );

        Payment payment = capturePayment();

        assertEquals(
                new BigDecimal("875.00"),
                payment.getPremiumPaid()
        );

        assertEquals(
                0,
                payment.getPenaltyPaid().signum()
        );

        assertEquals(
                new BigDecimal("1375.00"),
                installment.getPaidAmount()
        );

        assertEquals(
                0,
                PolicyService.outstanding(installment).signum()
        );

        assertEquals(
                "PAID",
                installment.getPaymentStatus()
        );
    }

    // PAY-14: Reject a penalty-only payment prohibited by the schema.
    @Test
    void shouldRejectPenaltyOnlyPayment() {

        Policy policy = createPolicy();

        Installment installment = createInstallment(
                policy,
                LocalDate.now().minusDays(1)
        );

        installment.setPaidAmount(
                new BigDecimal("1250.00")
        );

        installment.setPenalty(
                new BigDecimal("125.00")
        );

        Payment previousPayment = new Payment();

        previousPayment.setInstallment(installment);

        previousPayment.setPremiumPaid(
                new BigDecimal("1250.00")
        );

        previousPayment.setPenaltyPaid(
                BigDecimal.ZERO
        );

        when(installments.locked(1L))
                .thenReturn(Optional.of(installment));

        when(payments
                .findByInstallmentPolicyIdOrderByCreatedAtDesc(100L))
                .thenReturn(List.of(previousPayment));

        assertInvalidPayment(
                policy,
                createRequest("125.00"),
                "Payment cannot be allocated to premium and penalty"
        );

        verify(payments, never())
                .save(any(Payment.class));

        assertEquals(
                new BigDecimal("1250.00"),
                installment.getPaidAmount()
        );
    }

    // =========================================================
    // SHARED TEST HELPER METHODS
    // =========================================================

    /**
     * Creates a policy with a test identifier.
     */
    private Policy createPolicy() {

        Policy policy = mock(Policy.class);

        when(policy.getId()).thenReturn(100L);

        return policy;
    }

    /**
     * Creates an installment with the required test values.
     */
    private Installment createInstallment(
            Policy policy,
            LocalDate gracePeriodEndDate
    ) {

        Installment installment = new Installment();

        installment.setId(1L);
        installment.setPolicy(policy);
        installment.setInstallmentNumber(1);

        installment.setScheduledAmount(
                new BigDecimal("1250.00")
        );

        installment.setPaidAmount(BigDecimal.ZERO);
        installment.setPenalty(BigDecimal.ZERO);

        installment.setGracePeriodEndDate(
                gracePeriodEndDate
        );

        installment.setDueDate(
                gracePeriodEndDate.minusMonths(1)
        );

        installment.setPaymentStatus("PENDING");

        return installment;
    }

    /**
     * Creates a payment request with the supplied amount.
     */
    private PaymentRequest createRequest(String amount) {

        PaymentLine line = mock(PaymentLine.class);

        lenient().when(line.installmentId())
                .thenReturn(1L);

        lenient().when(line.amount())
                .thenReturn(new BigDecimal(amount));

        PaymentRequest request = mock(PaymentRequest.class);

        when(request.paymentMethod())
                .thenReturn("UPI");

        lenient().when(request.requestId())
                .thenReturn(REQUEST_ID);

        when(request.lines())
                .thenReturn(List.of(line));

        return request;
    }

    /**
     * Prepares repository responses for successful payments.
     */
    private void preparePaymentDetails(
            Policy policy,
            Installment installment
    ) {

        Customer customer = mock(Customer.class);
        Product product = mock(Product.class);

        when(policy.getCustomer())
                .thenReturn(customer);

        lenient().when(policy.getProduct())
                .thenReturn(product);

        when(installments.locked(1L))
                .thenReturn(Optional.of(installment));

        when(installments
                .findByPolicyIdOrderByInstallmentNumber(100L))
                .thenReturn(List.of(installment));

        when(payments
                .findByInstallmentPolicyIdOrderByCreatedAtDesc(100L))
                .thenReturn(List.of());
    }

    /**
     * Captures the generated payment transaction.
     */
    private Payment capturePayment() {

        ArgumentCaptor<Payment> captor =
                ArgumentCaptor.forClass(Payment.class);

        verify(payments).save(captor.capture());

        return captor.getValue();
    }

    /**
     * Returns the expected transaction reference.
     */
    private String transactionReference() {

        return "TXN-" + REQUEST_ID + "-1";
    }

    /**
     * Verifies invalid payment requests and error messages.
     */
    private void assertInvalidPayment(
            Policy policy,
            PaymentRequest request,
            String expectedMessage
    ) {

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.pay(policy, request)
        );

        assertEquals(
                HttpStatus.BAD_REQUEST,
                exception.getStatusCode()
        );

        assertEquals(
                expectedMessage,
                exception.getReason()
        );
    }
}