package com.healthdekho.service;

import com.healthdekho.dto.Detail;
import com.healthdekho.dto.InstallmentDto;
import com.healthdekho.dto.PaymentDto;
import com.healthdekho.dto.PaymentLine;
import com.healthdekho.dto.PaymentRequest;
import com.healthdekho.dto.PolicyDto;
import com.healthdekho.dto.ProductDto;
import com.healthdekho.dto.Registration;

import com.healthdekho.entity.Customer;
import com.healthdekho.entity.Installment;
import com.healthdekho.entity.Payment;
import com.healthdekho.entity.Policy;
import com.healthdekho.entity.Product;
import com.healthdekho.entity.RecommendationItem;

import com.healthdekho.repository.Customers;
import com.healthdekho.repository.Installments;
import com.healthdekho.repository.Items;
import com.healthdekho.repository.Payments;
import com.healthdekho.repository.Policies;
import com.healthdekho.repository.Products;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Period;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service layer responsible for insurance policy management,
 * policy registration, premium calculations, payments and search.
 *
 * Implements the core business rules of the HealthDekho
 * Insurance Management System.
 */
@Service
@Transactional
public class PolicyService {

    private final Customers customers;
    private final Products products;
    private final Policies policies;
    private final Installments installments;
    private final Payments payments;
    private final Items items;

    private static final BigDecimal PENALTY_RATE =
            new BigDecimal("0.10");

    /**
     * Constructor-based dependency injection.
     */
    public PolicyService(
            Customers customers,
            Products products,
            Policies policies,
            Installments installments,
            Payments payments,
            Items items) {

        this.customers = customers;
        this.products = products;
        this.policies = policies;
        this.installments = installments;
        this.payments = payments;
        this.items = items;
    }

    // =========================================================
    // CUSTOMER AND PRODUCT MANAGEMENT
    // =========================================================

    /**
     * Creates a bad request exception with a meaningful message.
     */
    public static ResponseStatusException bad(String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }

    /**
     * Retrieves a customer using their registered email address.
     */
    public Customer customer(String email) {

        return customers.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"
                ));
    }

    /**
     * Converts an insurance product entity into a response DTO.
     */
    public static ProductDto dto(Product product) {

        return new ProductDto(
                product.getId(),
                product.getProductCode(),
                product.getPolicyName(),
                product.getPolicyType(),
                product.getTermMonths(),
                product.getPremiumFrequency(),
                product.getPremiumAmount(),
                product.getSumInsured(),
                product.getMinEntryAge(),
                product.getMaxEntryAge()
        );
    }

    /**
     * Retrieves all registered policies belonging to
     * the authenticated customer.
     */
    public List<PolicyDto> getRegisteredPolicies(String email) {

        Customer customer = customer(email);

        return policies.findByCustomerId(customer.getId())
                .stream()
                .map(this::dto)
                .toList();
    }

    /**
     * Returns active insurance products that the customer
     * has not already registered for.
     */
    public List<Product> available(Customer customer) {

        Set<Long> registeredProductIds =
                policies.findByCustomerId(customer.getId())
                        .stream()
                        .map(policy -> policy.getProduct().getId())
                        .collect(Collectors.toSet());

        return products.findByActiveTrue()
                .stream()
                .filter(product ->
                        !registeredProductIds.contains(product.getId()))
                .toList();
    }

    // =========================================================
    // PREMIUM CALCULATION
    // =========================================================

    /**
     * Converts a premium payment frequency into months.
     */
    public static int months(String frequency) {

        return switch (frequency) {

            case "MONTHLY" -> 1;

            case "QUARTERLY" -> 3;

            case "HALF_YEARLY" -> 6;

            case "YEARLY" -> 12;

            default -> throw bad("Invalid premium frequency");
        };
    }

    /**
     * Calculates a 10% penalty on the unpaid premium amount
     * after the one-month grace period.
     */
    public static BigDecimal penalty(Installment installment) {

        if (installment.getPenalty().signum() > 0) {

            return installment.getPenalty();
        }

        boolean gracePeriodExpired = LocalDate.now()
                .isAfter(installment.getGracePeriodEndDate());

        boolean premiumUnpaid = installment.getPaidAmount()
                .compareTo(installment.getScheduledAmount()) < 0;

        if (gracePeriodExpired && premiumUnpaid) {

            BigDecimal unpaidAmount = installment.getScheduledAmount()
                    .subtract(installment.getPaidAmount());

            return unpaidAmount
                    .multiply(PENALTY_RATE)
                    .setScale(2, RoundingMode.HALF_UP);
        }

        return BigDecimal.ZERO;
    }

    /**
     * Calculates the remaining installment balance,
     * including any applicable penalty.
     */
    public static BigDecimal outstanding(Installment installment) {

        return installment.getScheduledAmount()
                .add(penalty(installment))
                .subtract(installment.getPaidAmount());
    }

    /**
     * Determines the current payment status of an installment.
     */
    public static String status(Installment installment) {

        if (outstanding(installment).signum() == 0) {

            return "PAID";
        }

        if (LocalDate.now()
                .isAfter(installment.getGracePeriodEndDate())) {

            return "OVERDUE";
        }

        if (installment.getPaidAmount().signum() > 0) {

            return "PARTIALLY_PAID";
        }

        return "PENDING";
    }

    // =========================================================
    // POLICY RESPONSE MANAGEMENT
    // =========================================================

    /**
     * Converts a policy entity into a detailed response DTO
     * containing premium and payment information.
     */
    public PolicyDto dto(Policy policy) {

        List<Installment> policyInstallments =
                installments.findByPolicyIdOrderByInstallmentNumber(
                        policy.getId()
                );

        

        BigDecimal totalPaid = policyInstallments.stream()
                .map(Installment::getPaidAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalOutstanding = policyInstallments.stream()
                .map(PolicyService::outstanding)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String paymentStatus;

        if (totalOutstanding.signum() == 0) {

            paymentStatus = "FULLY_PAID";

        } else if (policyInstallments.stream()
                .anyMatch(installment ->
                        "OVERDUE".equals(status(installment)))) {

            paymentStatus = "OVERDUE";

        } else if (totalPaid.signum() > 0) {

            paymentStatus = "PARTIALLY_PAID";

        } else {

            paymentStatus = "PENDING";
        }

        return new PolicyDto(
                policy.getPolicyNumber(),
                policy.getCustomer().getFullName(),
                policy.getCustomer().getDateOfBirth(),
                policy.getProduct().getPolicyName(),
                policy.getProduct().getPolicyType(),
                policy.getTermMonths(),
                policy.getStartDate(),
                policy.getMaturityDate(),
                policy.getPremiumFrequency(),
                policy.getPremiumAmount(),
                policy.getSumInsured(),
                policy.getStatus(),
                policy.getTotalPremiumPayable(),
                totalPaid,
                totalOutstanding,
                paymentStatus
        );
    }

    // =========================================================
    // POLICY REGISTRATION
    // =========================================================

    /**
     * Registers a new insurance policy after validating
     * product availability, customer age and policy terms.
     */
    public Policy register(
            Customer customer,
            Registration registration) {

        Product product = products.findById(registration.productId())
                .filter(Product::isActive)
                .orElseThrow(() -> bad("Product unavailable"));

        // Prevent duplicate policy registration.
        if (policies.existsByCustomerIdAndProductId(
                customer.getId(),
                product.getId())) {

            throw bad("Already registered");
        }

        // Validate customer date of birth and policy start date.
        if (customer.getDateOfBirth().isAfter(LocalDate.now())
                || registration.startDate().isBefore(LocalDate.now())) {

            throw bad("Invalid dates");
        }

        // Validate customer age eligibility.
        int customerAge = Period.between(
                customer.getDateOfBirth(),
                registration.startDate()
        ).getYears();

        if (customerAge < product.getMinEntryAge()
                || customerAge > product.getMaxEntryAge()) {

            throw bad("Age not eligible");
        }

        int frequencyMonths = months(product.getPremiumFrequency());

        // Validate product terms and financial values.
        if (product.getTermMonths() <= 0
                || product.getTermMonths() % frequencyMonths != 0
                || product.getPremiumAmount().signum() <= 0
                || product.getSumInsured().signum() <= 0) {

            throw bad("Invalid product terms");
        }

        int totalInstallments =
                product.getTermMonths() / frequencyMonths;

        // Create the customer policy.
        Policy policy = new Policy();

        policy.setCustomer(customer);
        policy.setProduct(product);
        policy.setPolicyNumber("HDP-" + UUID.randomUUID());
        policy.setStartDate(registration.startDate());

        policy.setMaturityDate(
                policy.getStartDate()
                .plusYears(product.getPolicyTermYears())
        );

        policy.setPremiumFrequency(product.getPremiumFrequency());
        policy.setPremiumAmount(product.getPremiumAmount());
        policy.setSumInsured(product.getSumInsured());

        policy.setTotalPremiumPayable(
                product.getPremiumAmount()
                        .multiply(BigDecimal.valueOf(totalInstallments))
        );

        policy.setStatus("ACTIVE");

        policies.save(policy);

        // Generate the complete premium installment schedule.
        generateInstallments(
                policy,
                product,
                frequencyMonths,
                totalInstallments
        );

        // Update the selected AI recommendation, if applicable.
       if (registration.recommendationItemId() != null) {

    items.findByIdAndCustomerId(
                    registration.recommendationItemId(),
                    customer.getId()
            )
            .filter(item ->
                    item.getProduct().getId()
                            .equals(product.getId()))
            .orElseThrow(() ->
                    bad("Invalid recommendation"));
}

        return policy;
    }

    /**
     * Generates installment due dates and one-month grace
     * periods based on the policy premium frequency.
     */
    private void generateInstallments(
            Policy policy,
            Product product,
            int frequencyMonths,
            int totalInstallments) {

        for (int index = 0; index < totalInstallments; index++) {

            YearMonth installmentMonth =
                    YearMonth.from(policy.getStartDate())
                            .plusMonths((long) index * frequencyMonths);

            int dueDay = Math.min(
                    policy.getStartDate().getDayOfMonth(),
                    installmentMonth.lengthOfMonth()
            );

            Installment installment = new Installment();

            installment.setPolicy(policy);
            installment.setInstallmentNumber(index + 1);
            installment.setDueDate(installmentMonth.atDay(dueDay));

            installment.setGracePeriodEndDate(
                    installment.getDueDate().plusMonths(1)
            );

            installment.setScheduledAmount(
                    product.getPremiumAmount()
            );

            installments.save(installment);
        }
    }

    // =========================================================
    // POLICY DETAILS
    // =========================================================

    /**
     * Retrieves a policy belonging to the authenticated customer.
     */
    public Policy get(Customer customer, String policyNumber) {

        return policies.findByPolicyNumberAndCustomerId(
                        policyNumber,
                        customer.getId()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Policy not found"
                ));
    }

    /**
     * Retrieves policy information, premium installments
     * and complete payment history.
     */
    public Detail detail(Policy policy) {

        PolicyDto policyDetails = dto(policy);

        List<InstallmentDto> installmentDetails =
                installments.findByPolicyIdOrderByInstallmentNumber(
                                policy.getId()
                        )
                        .stream()
                        .map(installment -> new InstallmentDto(
                                installment.getId(),
                                installment.getInstallmentNumber(),
                                installment.getDueDate(),
                                installment.getGracePeriodEndDate(),
                                installment.getScheduledAmount(),
                                installment.getPaidAmount(),
                                penalty(installment),
                                outstanding(installment),
                                status(installment)
                        ))
                        .toList();

        List<PaymentDto> paymentHistory =
                payments.findByInstallmentPolicyIdOrderByCreatedAtDesc(
                                policy.getId()
                        )
                        .stream()
                        .map(payment -> new PaymentDto(
                                payment.getTransactionReference(),
                                payment.getInstallment().getId(),
                                payment.getPaymentDate(),
                                payment.getAmountPaid(),
                                payment.getPenaltyAmount(),
                                payment.getPaymentMethod()
                        ))
                        .toList();

        return new Detail(
                policyDetails,
                installmentDetails,
                paymentHistory
        );
    }

    // =========================================================
    // PREMIUM PAYMENT MANAGEMENT
    // =========================================================

    /**
     * Processes full or partial payments for one or more
     * premium installments.
     */
public Detail pay(Policy policy, PaymentRequest request) {

    Set<String> supportedPaymentMethods =
            Set.of("UPI", "CARD", "NET_BANKING");

    if (!supportedPaymentMethods.contains(
            request.paymentMethod())) {

        throw bad("Invalid payment method");
    }

    Set<Long> processedInstallments = new HashSet<>();

    // Process installments in a consistent order.
    List<PaymentLine> paymentLines = request.lines()
            .stream()
            .sorted(Comparator.comparing(
                    PaymentLine::installmentId))
            .toList();

    for (PaymentLine paymentLine : paymentLines) {

        Long installmentId = paymentLine.installmentId();

        // Prevent duplicate installments in one request.
        if (!processedInstallments.add(installmentId)) {

            throw bad("Duplicate installment");
        }

        // Lock the installment for safe payment processing.
        Installment installment =
                installments.locked(installmentId)
                        .filter(item ->
                                item.getPolicy().getId()
                                        .equals(policy.getId()))
                        .orElseThrow(() ->
                                bad("Invalid installment"));

        String transactionReference =
                "TXN-" + request.requestId()
                        + "-" + installmentId;

        // Prevent duplicate payment transactions.
        if (payments.existsByTransactionReference(
                transactionReference)) {

            throw bad("Payment request already processed");
        }

        BigDecimal paymentAmount = paymentLine.amount();

        BigDecimal applicablePenalty = penalty(installment);

        BigDecimal outstandingAmount =
                installment.getScheduledAmount()
                        .add(applicablePenalty)
                        .subtract(installment.getPaidAmount());

        // Validate the requested payment amount.
        if (paymentAmount.signum() <= 0
                || paymentAmount.compareTo(
                        outstandingAmount) > 0) {

            throw bad(
                    "Payment exceeds outstanding or is invalid"
            );
        }

        // Retrieve previously recorded payments.
        List<Payment> previousPayments =
                payments.findByInstallmentPolicyIdOrderByCreatedAtDesc(
                                policy.getId()
                        )
                        .stream()
                        .filter(payment ->
                                installmentId.equals(
                                        payment.getInstallment().getId()))
                        .toList();

        BigDecimal previouslyPaidPremium =
                previousPayments.stream()
                        .map(Payment::getPremiumPaid)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal previouslyPaidPenalty =
                previousPayments.stream()
                        .map(Payment::getPenaltyPaid)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal remainingPremium =
                installment.getScheduledAmount()
                        .subtract(previouslyPaidPremium)
                        .max(BigDecimal.ZERO);

        BigDecimal remainingPenalty =
                applicablePenalty
                        .subtract(previouslyPaidPenalty)
                        .max(BigDecimal.ZERO);

        // Allocate payment towards outstanding penalty first,
        // while preserving a positive premium component.
        BigDecimal minimumPremium =
                new BigDecimal("0.01");

        BigDecimal penaltyPaid =
                remainingPenalty.min(
                        paymentAmount
                                .subtract(minimumPremium)
                                .max(BigDecimal.ZERO)
                );

        BigDecimal premiumPaid =
                paymentAmount.subtract(penaltyPaid);

        // The shared database requires premium_paid > 0.
        if (premiumPaid.signum() <= 0
                || premiumPaid.compareTo(remainingPremium) > 0
                || penaltyPaid.compareTo(remainingPenalty) > 0) {

            throw bad(
                    "Payment cannot be allocated to "
                            + "premium and penalty"
            );
        }

        // Prevent a partial payment from leaving
        // an outstanding penalty without any premium balance.
        BigDecimal premiumBalanceAfterPayment =
                remainingPremium.subtract(premiumPaid);

        BigDecimal penaltyBalanceAfterPayment =
                remainingPenalty.subtract(penaltyPaid);

        if (premiumBalanceAfterPayment.signum() == 0
                && penaltyBalanceAfterPayment.signum() > 0) {

            throw bad(
                    "Payment must include the remaining penalty"
            );
        }

        // Update the installment payment information.
        installment.setPenalty(applicablePenalty);

        installment.setPaidAmount(
                installment.getPaidAmount()
                        .add(paymentAmount)
        );

        installment.setPaymentStatus(status(installment));

        // Store actual premium and penalty payment components.
        Payment payment = new Payment();

        payment.setInstallment(installment);
        payment.setPremiumPaid(premiumPaid);
        payment.setPenaltyPaid(penaltyPaid);
        payment.setPaymentDate(LocalDate.now());
        payment.setTransactionReference(transactionReference);
        payment.setPaymentMethod(request.paymentMethod());

        payments.save(payment);
    }

    return detail(policy);
}

    // =========================================================
    // POLICY SEARCH
    // =========================================================

    /**
     * Searches customer policies using supported criteria
     * and returns paginated results.
     */
    public Page<PolicyDto> search(
            Customer customer,
            String policyNumber,
            String customerName,
            LocalDate dateOfBirth,
            int page) {

        policyNumber =
                policyNumber == null || policyNumber.isBlank()
                        ? null
                        : policyNumber.trim();

        customerName =
                customerName == null || customerName.isBlank()
                        ? null
                        : customerName.trim();

        boolean noSearchCriteria =
                policyNumber == null && customerName == null;

        boolean invalidDateOfBirthCombination =
                dateOfBirth != null
                        && (policyNumber == null
                        || customerName != null);

        boolean conflictingSearchCriteria =
                policyNumber != null && customerName != null;

        boolean futureDateOfBirth =
                dateOfBirth != null
                        && dateOfBirth.isAfter(LocalDate.now());

        if (noSearchCriteria
                || invalidDateOfBirthCombination
                || conflictingSearchCriteria
                || futureDateOfBirth) {

            throw bad(
                    "Use policy number, customer name, "
                            + "or policy number and DOB"
            );
        }

        PageRequest pageRequest = PageRequest.of(
                Math.max(0, page),
                20,
                Sort.by("id")
        );

        // Select the query matching the validated search criteria.
        Page<Policy> matchingPolicies;

        if (dateOfBirth != null) {

            matchingPolicies = policies
                    .findByCustomerIdAndPolicyNumberAndCustomerDateOfBirth(
                            customer.getId(),
                            policyNumber,
                            dateOfBirth,
                            pageRequest
                    );

        } else if (policyNumber != null) {

            matchingPolicies = policies.findByCustomerIdAndPolicyNumber(
                    customer.getId(),
                    policyNumber,
                    pageRequest
            );

        } else {

            matchingPolicies = policies
                    .findByCustomerIdAndCustomerFullNameContainingIgnoreCase(
                            customer.getId(),
                            customerName,
                            pageRequest
                    );
        }

        return matchingPolicies.map(this::dto);
    }
}