package com.healthdekho;

import com.healthdekho.entity.Installment;
import com.healthdekho.service.PolicyService;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Unit tests for premium frequency conversion, installment
 * payment status, grace period validation and penalty calculation.
 *
 * Verifies the core premium payment business rules independently
 * of the database and external AI services.
 */
class PolicyServiceTest {

    // 1. Verify premium frequency conversion.
    @Test
    void shouldConvertPremiumFrequencyIntoMonths() {

        assertEquals(1, PolicyService.months("MONTHLY"));
        assertEquals(3, PolicyService.months("QUARTERLY"));
        assertEquals(6, PolicyService.months("HALF_YEARLY"));
        assertEquals(12, PolicyService.months("YEARLY"));
    }

    // 2. Verify that no penalty applies within the grace period.
    @Test
    void shouldNotApplyPenaltyWithinGracePeriod() {

        Installment installment = createInstallment(
                "7500.00",
                "0.00",
                LocalDate.now().plusDays(10)
        );

        assertEquals(
                0,
                PolicyService.penalty(installment).signum()
        );

        assertEquals(
                new BigDecimal("7500.00"),
                PolicyService.outstanding(installment)
        );

        assertEquals(
                "PENDING",
                PolicyService.status(installment)
        );
    }

    // 3. Verify that no penalty applies on the grace period end date.
    @Test
    void shouldNotApplyPenaltyOnGracePeriodEndDate() {

        Installment installment = createInstallment(
                "100.00",
                "0.00",
                LocalDate.now()
        );

        assertEquals(
                0,
                PolicyService.penalty(installment).signum()
        );

        assertEquals(
                "PENDING",
                PolicyService.status(installment)
        );
    }

    // 4. Verify the 10% penalty for an unpaid overdue installment.
    @Test
    void shouldApplyPenaltyForUnpaidOverdueInstallment() {

        Installment installment = createInstallment(
                "7500.00",
                "0.00",
                LocalDate.now().minusDays(1)
        );

        assertEquals(
                new BigDecimal("750.00"),
                PolicyService.penalty(installment)
        );

        assertEquals(
                new BigDecimal("8250.00"),
                PolicyService.outstanding(installment)
        );

        assertEquals(
                "OVERDUE",
                PolicyService.status(installment)
        );
    }

    // 5. Verify that the penalty applies only to outstanding principal.
    @Test
    void shouldApplyPenaltyOnlyOnOutstandingPrincipal() {

        Installment installment = createInstallment(
                "7500.00",
                "2500.00",
                LocalDate.now().minusDays(1)
        );

        assertEquals(
                new BigDecimal("500.00"),
                PolicyService.penalty(installment)
        );

        assertEquals(
                new BigDecimal("5500.00"),
                PolicyService.outstanding(installment)
        );

        assertEquals(
                "OVERDUE",
                PolicyService.status(installment)
        );
    }

    // 6. Verify that fully paid installments receive no new penalty.
    @Test
    void shouldNotApplyPenaltyToFullyPaidInstallment() {

        Installment installment = createInstallment(
                "7500.00",
                "7500.00",
                LocalDate.now().minusDays(1)
        );

        assertEquals(
                0,
                PolicyService.penalty(installment).signum()
        );

        assertEquals(
                0,
                PolicyService.outstanding(installment).signum()
        );

        assertEquals(
                "PAID",
                PolicyService.status(installment)
        );
    }

    // 7. Verify the partially paid installment status.
    @Test
    void shouldMarkInstallmentAsPartiallyPaid() {

        Installment installment = createInstallment(
                "7500.00",
                "2500.00",
                LocalDate.now().plusDays(10)
        );

        assertEquals(
                "PARTIALLY_PAID",
                PolicyService.status(installment)
        );

        assertEquals(
                new BigDecimal("5000.00"),
                PolicyService.outstanding(installment)
        );
    }

    // 8. Verify full settlement of premium and penalty.
    @Test
    void shouldMarkOverdueInstallmentAsPaidAfterSettlement() {

        Installment installment = createInstallment(
                "1250.00",
                "500.00",
                LocalDate.now().minusDays(1)
        );

        assertEquals(
                new BigDecimal("75.00"),
                PolicyService.penalty(installment)
        );

        assertEquals(
                new BigDecimal("825.00"),
                PolicyService.outstanding(installment)
        );

        // Store the assessed penalty.
        installment.setPenalty(
                PolicyService.penalty(installment)
        );

        // Simulate complete settlement of premium and penalty.
        installment.setPaidAmount(
                new BigDecimal("1325.00")
        );

        assertEquals(
                0,
                PolicyService.outstanding(installment).signum()
        );

        assertEquals(
                "PAID",
                PolicyService.status(installment)
        );
    }

    // 9. Verify that an existing penalty is not recalculated.
    @Test
    void shouldNotRecalculateAlreadyAssessedPenalty() {

        Installment installment = createInstallment(
                "7500.00",
                "2500.00",
                LocalDate.now().minusDays(1)
        );

        installment.setPenalty(
                PolicyService.penalty(installment)
        );

        assertEquals(
                new BigDecimal("500.00"),
                installment.getPenalty()
        );

        // Simulate an additional partial payment of 1000.
        installment.setPaidAmount(
                new BigDecimal("3500.00")
        );

        assertEquals(
                new BigDecimal("500.00"),
                PolicyService.penalty(installment)
        );

        assertEquals(
                new BigDecimal("4500.00"),
                PolicyService.outstanding(installment)
        );
    }

    /**
     * Reusable helper for creating installment test data
     * with configurable premium amounts and grace periods.
     */
    private Installment createInstallment(
            String scheduledAmount,
            String paidAmount,
            LocalDate gracePeriodEndDate
    ) {

        Installment installment = new Installment();

        installment.setScheduledAmount(
                new BigDecimal(scheduledAmount)
        );

        installment.setPaidAmount(
                new BigDecimal(paidAmount)
        );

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
}