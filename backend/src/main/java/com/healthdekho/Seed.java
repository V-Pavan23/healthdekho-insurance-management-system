package com.healthdekho;

import org.springframework.stereotype.Component;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.math.BigDecimal;
import java.util.List;


@Component
public class Seed implements CommandLineRunner {

    private final Customers customers;
    private final Products products;
    private final Policies policies;
    private final Installments installments;
    private final Payments payments;
    private final PasswordEncoder passwordEncoder;


    // Constructor Injection
    public Seed(
            Customers customers,
            Products products,
            Policies policies,
            Installments installments,
            Payments payments,
            PasswordEncoder passwordEncoder
    ) {
        this.customers = customers;
        this.products = products;
        this.policies = policies;
        this.installments = installments;
        this.payments = payments;
        this.passwordEncoder = passwordEncoder;
    }


    // Execute sample data initialization on application startup
    @Override
    @Transactional
    public void run(String... args) {

        seedCustomers();
        seedProducts();
        seedPolicies();

        System.out.println(
                "HealthDekho sample data initialization completed."
        );
    }


    // ==========================================
    // 1. CUSTOMER INITIALIZATION
    // ==========================================

    private void seedCustomers() {

        createCustomer(
                "aarav.sharma@example.com",
                "Aarav Sharma",
                "1990-04-15",
                "9876501001"
        );

        createCustomer(
                "meera.iyer@example.com",
                "Meera Iyer",
                "1985-09-22",
                "9876501002"
        );

        createCustomer(
                "rohan.verma@example.com",
                "Rohan Verma",
                "2000-01-10",
                "9876501003"
        );
    }


    private void createCustomer(
            String email,
            String fullName,
            String dateOfBirth,
            String phone
    ) {

        // Prevent duplicate customer records
        if (customers.findByEmail(email).isPresent()) {
            return;
        }

        Customer customer = new Customer();

        customer.email = email;
        customer.fullName = fullName;
        customer.dateOfBirth = LocalDate.parse(dateOfBirth);
        customer.phone = phone;
        customer.status = "ACTIVE";

        // Store encoded demo password
        customer.passwordHash =
                passwordEncoder.encode("Demo@123");

        customers.save(customer);
    }


    // ==========================================
    // 2. INSURANCE PRODUCT INITIALIZATION
    // ==========================================

    private void seedProducts() {

        createProduct(
                "HD-TERM-001",
                "HealthDekho Secure Term",
                "TERM",
                240,
                "MONTHLY",
                "1250.00",
                "5000000.00",
                18,
                60
        );

        createProduct(
                "HD-HEALTH-001",
                "HealthDekho Family Health",
                "HEALTH",
                12,
                "YEARLY",
                "18000.00",
                "1000000.00",
                18,
                65
        );

        createProduct(
                "HD-SAV-001",
                "HealthDekho Smart Savings",
                "SAVINGS",
                120,
                "QUARTERLY",
                "7500.00",
                "1500000.00",
                21,
                55
        );
    }


    private void createProduct(
            String productCode,
            String policyName,
            String policyType,
            int termMonths,
            String premiumFrequency,
            String premiumAmount,
            String sumInsured,
            int minEntryAge,
            int maxEntryAge
    ) {

        // Prevent duplicate insurance products
        if (products.findByProductCode(productCode).isPresent()) {
            return;
        }

        Product product = new Product();

        product.productCode = productCode;
        product.policyName = policyName;
        product.policyType = policyType;
        product.termMonths = termMonths;
        product.premiumFrequency = premiumFrequency;

        product.premiumAmount = new BigDecimal(premiumAmount);
        product.sumInsured = new BigDecimal(sumInsured);

        product.minEntryAge = minEntryAge;
        product.maxEntryAge = maxEntryAge;
        product.active = true;

        products.save(product);
    }


    // ==========================================
    // 3. CUSTOMER POLICY INITIALIZATION
    // ==========================================

    private void seedPolicies() {

        // Aarav Sharma - Secure Term Insurance
        createPolicy(
                "aarav.sharma@example.com",
                "HD-TERM-001",
                "HDP-2026-0001",
                LocalDate.of(2026, 11, 20)
        );

        // Meera Iyer - Family Health Insurance
        createPolicy(
                "meera.iyer@example.com",
                "HD-HEALTH-001",
                "HDP-2026-0002",
                LocalDate.of(2026, 11, 20)
        );
    }


    private void createPolicy(
            String customerEmail,
            String productCode,
            String policyNumber,
            LocalDate startDate
    ) {

        Customer customer = customers
                .findByEmail(customerEmail)
                .orElseThrow();

        Product product = products
                .findByProductCode(productCode)
                .orElseThrow();

        // Prevent duplicate policy registration
        if (policies.existsByCustomerIdAndProductId(
                customer.id, product.id)) {
            return;
        }

        int frequencyMonths =
                PolicyService.months(product.premiumFrequency);

        int totalInstallments =
                product.termMonths / frequencyMonths;

        Policy policy = new Policy();

        policy.customer = customer;
        policy.product = product;
        policy.policyNumber = policyNumber;
        policy.startDate = startDate;

        policy.maturityDate = startDate
                .plusMonths(product.termMonths)
                .minusDays(1);

        policy.premiumFrequency = product.premiumFrequency;
        policy.premiumAmount = product.premiumAmount;
        policy.sumInsured = product.sumInsured;

        policy.totalPremiumPayable = product.premiumAmount
                .multiply(BigDecimal.valueOf(totalInstallments));

        policy.status = "ACTIVE";

        policies.save(policy);

        // Generate complete premium installment schedule
        generateInstallments(
                policy,
                frequencyMonths,
                totalInstallments
        );

        // Initialize sample premium payments
        seedPayments(policy);
    }


    // ==========================================
    // 4. PREMIUM INSTALLMENT INITIALIZATION
    // ==========================================

    private void generateInstallments(
            Policy policy,
            int frequencyMonths,
            int totalInstallments
    ) {

        for (int index = 0; index < totalInstallments; index++) {

            YearMonth paymentMonth = YearMonth
                    .from(policy.startDate)
                    .plusMonths((long) index * frequencyMonths);

            int dueDay = Math.min(
                    policy.startDate.getDayOfMonth(),
                    paymentMonth.lengthOfMonth()
            );

            LocalDate dueDate = paymentMonth.atDay(dueDay);

            Installment installment = new Installment();

            installment.policy = policy;
            installment.installmentNumber = index + 1;
            installment.dueDate = dueDate;

            installment.gracePeriodEndDate =
                    dueDate.plusMonths(1);

            installment.scheduledAmount = policy.premiumAmount;
            installment.paidAmount = BigDecimal.ZERO;
            installment.penalty = BigDecimal.ZERO;
            installment.paymentStatus = "PENDING";

            installments.save(installment);
        }
    }


    // ==========================================
    // 5. PREMIUM PAYMENT INITIALIZATION
    // ==========================================

    private void seedPayments(Policy policy) {

        List<Installment> schedule = installments
                .findByPolicyIdOrderByInstallmentNumber(policy.id);

        if ("HDP-2026-0001".equals(policy.policyNumber)) {

            // Aarav's first installment - fully paid
            createPayment(
                    schedule.get(0),
                    "TXN-HD-000001",
                    LocalDate.of(2026, 11, 20),
                    "1250.00",
                    "UPI"
            );

            // Aarav's second installment - partially paid
            LocalDate samplePaymentDate =
                    LocalDate.of(2026, 12, 20);

            // Avoid recording a payment in the future
            if (samplePaymentDate.isAfter(LocalDate.now())) {
                samplePaymentDate = LocalDate.now();
            }

            createPayment(
                    schedule.get(1),
                    "TXN-HD-000002",
                    samplePaymentDate,
                    "500.00",
                    "NET_BANKING"
            );

        } else if ("HDP-2026-0002".equals(policy.policyNumber)) {

            // Meera's yearly installment - fully paid
            createPayment(
                    schedule.get(0),
                    "TXN-HD-000003",
                    LocalDate.of(2026, 11, 20),
                    "18000.00",
                    "CARD"
            );
        }
    }


    private void createPayment(
            Installment installment,
            String transactionReference,
            LocalDate paymentDate,
            String amount,
            String paymentMethod
    ) {

        // Prevent duplicate payment transactions
        if (payments.existsByTransactionReference(
                transactionReference)) {
            return;
        }

        BigDecimal paymentAmount = new BigDecimal(amount);

        BigDecimal remainingAmount = installment.scheduledAmount
                .subtract(installment.paidAmount);

        // Validate sample payment amount
        if (paymentAmount.signum() <= 0
                || paymentAmount.compareTo(remainingAmount) > 0) {

            throw new IllegalStateException(
                    "Invalid sample premium payment amount."
            );
        }

        Payment payment = new Payment();

        payment.installment = installment;
        payment.transactionReference = transactionReference;
        payment.paymentDate = paymentDate;
        payment.amountPaid = paymentAmount;
        payment.penaltyAmount = BigDecimal.ZERO;
        payment.paymentMethod = paymentMethod;

        payments.save(payment);

        // Update installment paid amount
        installment.paidAmount = installment.paidAmount
                .add(paymentAmount);

        // Update installment payment status
        if (installment.paidAmount.compareTo(
                installment.scheduledAmount) == 0) {

            installment.paymentStatus = "PAID";

        } else {

            installment.paymentStatus = "PARTIALLY_PAID";
        }

        installments.save(installment);
    }
}