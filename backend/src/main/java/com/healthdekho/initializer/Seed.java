package com.healthdekho.initializer;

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

import com.healthdekho.service.PolicyService;

import org.springframework.stereotype.Component;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.math.BigDecimal;
import java.util.List;

/**
 * Database initializer responsible for creating sample customers,
 * insurance products, registered policies, premium installments
 * and payment records.
 *
 * Prevents duplicate records during subsequent application startups
 * and preserves existing customer data.
 */
@Component
public class Seed implements CommandLineRunner {

    private final Customers customers;
    private final Products products;
    private final Policies policies;
    private final Installments installments;
    private final Payments payments;
    private final PasswordEncoder passwordEncoder;

    /**
     * Constructor-based dependency injection.
     */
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

    /**
     * Executes sample data initialization on application startup.
     */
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

    // =========================================================
    // 1. CUSTOMER INITIALIZATION
    // =========================================================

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

    /**
     * Creates a sample customer only when the email address
     * does not already exist in the database.
     */
    private void createCustomer(
            String email,
            String fullName,
            String dateOfBirth,
            String phone
    ) {

        // Prevent duplicate customer records.
        if (customers.findByEmail(email).isPresent()) {
            return;
        }

        Customer customer = new Customer();

        customer.setEmail(email);
        customer.setFullName(fullName);
        customer.setDateOfBirth(LocalDate.parse(dateOfBirth));
        customer.setPhone(phone);
        customer.setStatus("ACTIVE");

        // Store encoded demo password.
        customer.setPasswordHash(
                passwordEncoder.encode("Demo@123")
        );

        customers.save(customer);
    }

    // =========================================================
    // 2. INSURANCE PRODUCT INITIALIZATION
    // =========================================================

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

    /**
     * Creates an insurance product with its premium amount,
     * policy term, coverage and customer eligibility criteria.
     */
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

        // Prevent duplicate insurance products.
        if (products.findByProductCode(productCode).isPresent()) {
            return;
        }

        Product product = new Product();

        product.setProductCode(productCode);
        product.setPolicyName(policyName);
        product.setPolicyType(policyType);
        product.setTermMonths(termMonths);
        product.setPremiumFrequency(premiumFrequency);

        product.setPremiumAmount(
                new BigDecimal(premiumAmount)
        );

        product.setSumInsured(
                new BigDecimal(sumInsured)
        );

        product.setMinEntryAge(minEntryAge);
        product.setMaxEntryAge(maxEntryAge);
        product.setActive(true);

        products.save(product);
    }

    // =========================================================
    // 3. CUSTOMER POLICY INITIALIZATION
    // =========================================================

    private void seedPolicies() {

        // Aarav Sharma - Secure Term Insurance.
        createPolicy(
                "aarav.sharma@example.com",
                "HD-TERM-001",
                "HDP-2026-0001",
                LocalDate.of(2026, 11, 20)
        );

        // Meera Iyer - Family Health Insurance.
        createPolicy(
                "meera.iyer@example.com",
                "HD-HEALTH-001",
                "HDP-2026-0002",
                LocalDate.of(2026, 11, 20)
        );
    }

    /**
     * Creates a sample registered policy and initializes its
     * premium installment schedule and sample payment records.
     */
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

        // Prevent duplicate policy registration.
        if (policies.existsByCustomerIdAndProductId(
                customer.getId(),
                product.getId())) {

            return;
        }

        int frequencyMonths =
                PolicyService.months(
                        product.getPremiumFrequency()
                );

        int totalInstallments =
                product.getTermMonths() / frequencyMonths;

        Policy policy = new Policy();

        policy.setCustomer(customer);
        policy.setProduct(product);
        policy.setPolicyNumber(policyNumber);
        policy.setStartDate(startDate);

        policy.setMaturityDate(
                startDate
                        .plusMonths(product.getTermMonths())
                        .minusDays(1)
        );

        policy.setPremiumFrequency(
                product.getPremiumFrequency()
        );

        policy.setPremiumAmount(
                product.getPremiumAmount()
        );

        policy.setSumInsured(
                product.getSumInsured()
        );

        policy.setTotalPremiumPayable(
                product.getPremiumAmount()
                        .multiply(
                                BigDecimal.valueOf(totalInstallments)
                        )
        );

        policy.setStatus("ACTIVE");

        policies.save(policy);

        // Generate complete premium installment schedule.
        generateInstallments(
                policy,
                frequencyMonths,
                totalInstallments
        );

        // Initialize sample premium payments.
        seedPayments(policy);
    }

    // =========================================================
    // 4. PREMIUM INSTALLMENT INITIALIZATION
    // =========================================================

    /**
     * Generates installment due dates according to the policy's
     * premium frequency and assigns a one-month grace period.
     */
    private void generateInstallments(
            Policy policy,
            int frequencyMonths,
            int totalInstallments
    ) {

        for (int index = 0; index < totalInstallments; index++) {

            YearMonth paymentMonth = YearMonth
                    .from(policy.getStartDate())
                    .plusMonths((long) index * frequencyMonths);

            int dueDay = Math.min(
                    policy.getStartDate().getDayOfMonth(),
                    paymentMonth.lengthOfMonth()
            );

            LocalDate dueDate = paymentMonth.atDay(dueDay);

            Installment installment = new Installment();

            installment.setPolicy(policy);
            installment.setInstallmentNumber(index + 1);
            installment.setDueDate(dueDate);

            installment.setGracePeriodEndDate(
                    dueDate.plusMonths(1)
            );

            installment.setScheduledAmount(
                    policy.getPremiumAmount()
            );

            installment.setPaidAmount(BigDecimal.ZERO);
            installment.setPenalty(BigDecimal.ZERO);
            installment.setPaymentStatus("PENDING");

            installments.save(installment);
        }
    }

    // =========================================================
    // 5. PREMIUM PAYMENT INITIALIZATION
    // =========================================================

    /**
     * Creates sample full and partial premium payments
     * for the initially registered customer policies.
     */
    private void seedPayments(Policy policy) {

        List<Installment> schedule = installments
                .findByPolicyIdOrderByInstallmentNumber(
                        policy.getId()
                );

        if ("HDP-2026-0001".equals(policy.getPolicyNumber())) {

            // Aarav's first installment - fully paid.
            createPayment(
                    schedule.get(0),
                    "TXN-HD-000001",
                    LocalDate.of(2026, 11, 20),
                    "1250.00",
                    "UPI"
            );

            // Aarav's second installment - partially paid.
            LocalDate samplePaymentDate =
                    LocalDate.of(2026, 12, 20);

            // Avoid recording a payment in the future.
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

        } else if ("HDP-2026-0002".equals(
                policy.getPolicyNumber())) {

            // Meera's yearly installment - fully paid.
            createPayment(
                    schedule.get(0),
                    "TXN-HD-000003",
                    LocalDate.of(2026, 11, 20),
                    "18000.00",
                    "CARD"
            );
        }
    }

    /**
     * Creates a sample premium payment after validating
     * the transaction reference and outstanding amount.
     *
     * Updates the installment's paid amount and payment status.
     */
    private void createPayment(
            Installment installment,
            String transactionReference,
            LocalDate paymentDate,
            String amount,
            String paymentMethod
    ) {

        // Prevent duplicate payment transactions.
        if (payments.existsByTransactionReference(
                transactionReference)) {

            return;
        }

        BigDecimal paymentAmount = new BigDecimal(amount);

        BigDecimal remainingAmount = installment
                .getScheduledAmount()
                .subtract(installment.getPaidAmount());

        // Validate sample payment amount.
        if (paymentAmount.signum() <= 0
                || paymentAmount.compareTo(remainingAmount) > 0) {

            throw new IllegalStateException(
                    "Invalid sample premium payment amount."
            );
        }

        Payment payment = new Payment();

        payment.setInstallment(installment);
        payment.setTransactionReference(transactionReference);
        payment.setPaymentDate(paymentDate);
        payment.setAmountPaid(paymentAmount);
        payment.setPenaltyAmount(BigDecimal.ZERO);
        payment.setPaymentMethod(paymentMethod);

        payments.save(payment);

        // Update installment paid amount.
        installment.setPaidAmount(
                installment.getPaidAmount()
                        .add(paymentAmount)
        );

        // Update installment payment status.
        if (installment.getPaidAmount().compareTo(
                installment.getScheduledAmount()) == 0) {

            installment.setPaymentStatus("PAID");

        } else {

            installment.setPaymentStatus("PARTIALLY_PAID");
        }

        installments.save(installment);
    }
}