package com.healthdekho;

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
 */
@Service
@Transactional
class PolicyService {

    private final Customers customers;
    private final Products products;
    private final Policies policies;
    private final Installments installments;
    private final Payments payments;
    private final Items items;

    private static final BigDecimal PENALTY_RATE =
            new BigDecimal("0.10");

    // Constructor-based dependency injection
    PolicyService(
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
    static ResponseStatusException bad(String message) {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }

    /**
     * Retrieves a customer using their registered email address.
     */
    Customer customer(String email) {
        return customers.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"
                ));
    }

    /**
     * Converts an insurance product entity into a response DTO.
     */
    static ProductDto dto(Product product) {
        return new ProductDto(
                product.id,
                product.productCode,
                product.policyName,
                product.policyType,
                product.termMonths,
                product.premiumFrequency,
                product.premiumAmount,
                product.sumInsured,
                product.minEntryAge,
                product.maxEntryAge
        );
    }

    /**
     * Retrieves all registered policies belonging to
     * the authenticated customer.
     */
    public List<PolicyDto> getRegisteredPolicies(String email) {

        Customer customer = customer(email);

        return policies.findByCustomerId(customer.id)
                .stream()
                .map(this::dto)
                .toList();
    }

    /**
     * Returns active insurance products that the customer
     * has not already registered for.
     */
    List<Product> available(Customer customer) {

        Set<Long> registeredProductIds =
                policies.findByCustomerId(customer.id)
                        .stream()
                        .map(policy -> policy.product.id)
                        .collect(Collectors.toSet());

        return products.findByActiveTrue()
                .stream()
                .filter(product ->
                        !registeredProductIds.contains(product.id))
                .toList();
    }

    // =========================================================
    // PREMIUM CALCULATION
    // =========================================================

    /**
     * Converts a premium payment frequency into months.
     */
    static int months(String frequency) {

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
    static BigDecimal penalty(Installment installment) {

        if (installment.penalty.signum() > 0) {
            return installment.penalty;
        }

        boolean gracePeriodExpired = LocalDate.now()
                .isAfter(installment.gracePeriodEndDate);

        boolean premiumUnpaid = installment.paidAmount
                .compareTo(installment.scheduledAmount) < 0;

        if (gracePeriodExpired && premiumUnpaid) {

            BigDecimal unpaidAmount = installment.scheduledAmount
                    .subtract(installment.paidAmount);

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
    static BigDecimal outstanding(Installment installment) {

        return installment.scheduledAmount
                .add(penalty(installment))
                .subtract(installment.paidAmount);
    }

    /**
     * Determines the current payment status of an installment.
     */
    static String status(Installment installment) {

        if (outstanding(installment).signum() == 0) {
            return "PAID";
        }

        if (LocalDate.now()
                .isAfter(installment.gracePeriodEndDate)) {
            return "OVERDUE";
        }

        if (installment.paidAmount.signum() > 0) {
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
    PolicyDto dto(Policy policy) {

        List<Installment> policyInstallments =
                installments.findByPolicyIdOrderByInstallmentNumber(
                        policy.id
                );

        policyInstallments.forEach(installment ->
                installment.paymentStatus = status(installment));

        BigDecimal totalPaid = policyInstallments.stream()
                .map(installment -> installment.paidAmount)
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
                policy.policyNumber,
                policy.customer.fullName,
                policy.customer.dateOfBirth,
                policy.product.policyName,
                policy.product.policyType,
                policy.product.termMonths,
                policy.startDate,
                policy.maturityDate,
                policy.premiumFrequency,
                policy.premiumAmount,
                policy.sumInsured,
                policy.status,
                policy.totalPremiumPayable,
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
    Policy register(Customer customer, Registration registration) {

        Product product = products.findById(registration.productId())
                .filter(item -> item.active)
                .orElseThrow(() -> bad("Product unavailable"));

        // Prevent duplicate policy registration.
        if (policies.existsByCustomerIdAndProductId(
                customer.id, product.id)) {

            throw bad("Already registered");
        }

        // Validate customer date of birth and policy start date.
        if (customer.dateOfBirth.isAfter(LocalDate.now())
                || registration.startDate().isBefore(LocalDate.now())) {

            throw bad("Invalid dates");
        }

        // Validate customer age eligibility.
        int customerAge = Period.between(
                customer.dateOfBirth,
                registration.startDate()
        ).getYears();

        if (customerAge < product.minEntryAge
                || customerAge > product.maxEntryAge) {

            throw bad("Age not eligible");
        }

        int frequencyMonths = months(product.premiumFrequency);

        // Validate product terms and financial values.
        if (product.termMonths <= 0
                || product.termMonths % frequencyMonths != 0
                || product.premiumAmount.signum() <= 0
                || product.sumInsured.signum() <= 0) {

            throw bad("Invalid product terms");
        }

        int totalInstallments =
                product.termMonths / frequencyMonths;

        // Create the customer policy.
        Policy policy = new Policy();

        policy.customer = customer;
        policy.product = product;
        policy.policyNumber = "HDP-" + UUID.randomUUID();
        policy.startDate = registration.startDate();

        policy.maturityDate = policy.startDate
                .plusMonths(product.termMonths)
                .minusDays(1);

        policy.premiumFrequency = product.premiumFrequency;
        policy.premiumAmount = product.premiumAmount;
        policy.sumInsured = product.sumInsured;

        policy.totalPremiumPayable = product.premiumAmount
                .multiply(BigDecimal.valueOf(totalInstallments));

        policy.status = "ACTIVE";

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

            RecommendationItem recommendation =
                    items.findByIdAndRequestCustomerId(
                                    registration.recommendationItemId(),
                                    customer.id
                            )
                            .filter(item ->
                                    item.product.id.equals(product.id))
                            .orElseThrow(() ->
                                    bad("Invalid recommendation"));

            recommendation.selectedForRegistration = true;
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
                    YearMonth.from(policy.startDate)
                            .plusMonths((long) index * frequencyMonths);

            int dueDay = Math.min(
                    policy.startDate.getDayOfMonth(),
                    installmentMonth.lengthOfMonth()
            );

            Installment installment = new Installment();

            installment.policy = policy;
            installment.installmentNumber = index + 1;
            installment.dueDate = installmentMonth.atDay(dueDay);

            installment.gracePeriodEndDate =
                    installment.dueDate.plusMonths(1);

            installment.scheduledAmount = product.premiumAmount;

            installments.save(installment);
        }
    }

    // =========================================================
    // POLICY DETAILS
    // =========================================================

    /**
     * Retrieves a policy belonging to the authenticated customer.
     */
    Policy get(Customer customer, String policyNumber) {

        return policies.findByPolicyNumberAndCustomerId(
                        policyNumber,
                        customer.id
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
    Detail detail(Policy policy) {

        PolicyDto policyDetails = dto(policy);

        List<InstallmentDto> installmentDetails =
                installments.findByPolicyIdOrderByInstallmentNumber(
                                policy.id
                        )
                        .stream()
                        .map(installment -> new InstallmentDto(
                                installment.id,
                                installment.installmentNumber,
                                installment.dueDate,
                                installment.gracePeriodEndDate,
                                installment.scheduledAmount,
                                installment.paidAmount,
                                penalty(installment),
                                outstanding(installment),
                                status(installment)
                        ))
                        .toList();

        List<PaymentDto> paymentHistory =
                payments.findByInstallmentPolicyIdOrderByCreatedAtDesc(
                                policy.id
                        )
                        .stream()
                        .map(payment -> new PaymentDto(
                                payment.transactionReference,
                                payment.installment.id,
                                payment.paymentDate,
                                payment.amountPaid,
                                payment.penaltyAmount,
                                payment.paymentMethod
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
    Detail pay(Policy policy, PaymentRequest request) {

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

            // Lock the installment to prevent concurrent updates.
            Installment installment =
                    installments.locked(installmentId)
                            .filter(item ->
                                    item.policy.id.equals(policy.id))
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

            // Prevent invalid payments and overpayments.
            if (paymentAmount.signum() <= 0
                    || paymentAmount.compareTo(
                            outstanding(installment)) > 0) {

                throw bad(
                        "Payment exceeds outstanding or is invalid"
                );
            }

            BigDecimal previousPenalty = installment.penalty;

            installment.penalty = penalty(installment);

            installment.paidAmount = installment.paidAmount
                    .add(paymentAmount);

            installment.paymentStatus = status(installment);

            // Create the payment transaction record.
            Payment payment = new Payment();

            payment.installment = installment;
            payment.amountPaid = paymentAmount;

            payment.penaltyAmount = installment.penalty
                    .subtract(previousPenalty);

            payment.paymentDate = LocalDate.now();
            payment.transactionReference = transactionReference;
            payment.paymentMethod = request.paymentMethod();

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
    Page<PolicyDto> search(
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
                            customer.id,
                            policyNumber,
                            dateOfBirth,
                            pageRequest
                    );
        } else if (policyNumber != null) {
            matchingPolicies = policies.findByCustomerIdAndPolicyNumber(
                    customer.id,
                    policyNumber,
                    pageRequest
            );
        } else {
            matchingPolicies = policies
                    .findByCustomerIdAndCustomerFullNameContainingIgnoreCase(
                            customer.id,
                            customerName,
                            pageRequest
                    );
        }

        return matchingPolicies.map(this::dto);
    }
}
