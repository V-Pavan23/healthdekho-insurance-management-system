package com.healthdekho.controller;

import com.healthdekho.ai.AiService;

import com.healthdekho.dto.AiInput;
import com.healthdekho.dto.Detail;
import com.healthdekho.dto.PaymentRequest;
import com.healthdekho.dto.PolicyDto;
import com.healthdekho.dto.ProductDto;
import com.healthdekho.dto.Profile;
import com.healthdekho.dto.RecommendationDto;
import com.healthdekho.dto.Registration;

import com.healthdekho.entity.Customer;
import com.healthdekho.entity.Policy;

import com.healthdekho.service.PolicyService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

/**
 * REST controller responsible for handling customer profiles,
 * insurance products, policy registration, premium payments,
 * policy searches and AI-based insurance recommendations.
 *
 * Delegates business logic to the service and AI integration
 * layers and returns structured DTO responses to the frontend.
 */
@RestController
@RequestMapping("/api")
@Transactional
public class ApiController {

    private final PolicyService policyService;
    private final AiService aiService;

    /**
     * Constructor-based dependency injection.
     */
    public ApiController(
            PolicyService policyService,
            AiService aiService) {

        this.policyService = policyService;
        this.aiService = aiService;
    }

    // =========================================================
    // FR1 - CUSTOMER PROFILE AND DASHBOARD
    // =========================================================

    /**
     * Retrieves the authenticated customer's profile.
     */
    @GetMapping("/profile")
    public Profile getProfile(Principal principal) {

        Customer customer =
                policyService.customer(principal.getName());

        return new Profile(
                customer.getFullName(),
                customer.getDateOfBirth(),
                customer.getPhone(),
                customer.getEmail()
        );
    }

    /**
     * Retrieves active insurance products that the customer
     * has not already registered for.
     */
    @GetMapping("/products")
    public List<ProductDto> getAvailableProducts(
            Principal principal) {

        Customer customer =
                policyService.customer(principal.getName());

        return policyService.available(customer)
                .stream()
                .map(PolicyService::dto)
                .toList();
    }

    /**
     * Retrieves all registered insurance policies belonging
     * to the authenticated customer.
     */
    @GetMapping("/policies")
    public List<PolicyDto> getRegisteredPolicies(
            Principal principal) {

        return policyService.getRegisteredPolicies(
                principal.getName()
        );
    }

    // =========================================================
    // FR2 - AI INSURANCE RECOMMENDATIONS
    // =========================================================

    /**
     * Generates personalized insurance recommendations
     * using Spring AI and AWS Bedrock.
     */
    @PostMapping("/recommendations")
    public List<RecommendationDto> getRecommendations(
            Principal principal,
            @Valid @RequestBody AiInput input) {

        return aiService.recommend(
                principal.getName(),
                input
        );
    }

    // =========================================================
    // FR3 - INSURANCE POLICY REGISTRATION
    // =========================================================

    /**
     * Registers a new insurance policy for the authenticated
     * customer after validating the registration request.
     */
    @PostMapping("/policies")
    @ResponseStatus(HttpStatus.CREATED)
    public PolicyDto registerPolicy(
            Principal principal,
            @Valid @RequestBody Registration registration) {

        Customer customer =
                policyService.customer(principal.getName());

        Policy registeredPolicy =
                policyService.register(customer, registration);

        return policyService.dto(registeredPolicy);
    }

    // =========================================================
    // FR4 - POLICY DETAILS AND PREMIUM PAYMENTS
    // =========================================================

    /**
     * Retrieves complete policy details, installment schedules
     * and payment history for the authenticated customer.
     */
    @GetMapping("/policies/{number}")
    public Detail getPolicyDetails(
            Principal principal,
            @PathVariable("number") String policyNumber) {

        Customer customer =
                policyService.customer(principal.getName());

        Policy policy =
                policyService.get(customer, policyNumber);

        return policyService.detail(policy);
    }

    /**
     * Processes full or partial premium payments for one
     * or more installments belonging to a customer policy.
     */
    @PostMapping("/policies/{number}/payments")
    public Detail processPayment(
            Principal principal,
            @PathVariable("number") String policyNumber,
            @Valid @RequestBody PaymentRequest paymentRequest) {

        Customer customer =
                policyService.customer(principal.getName());

        Policy policy =
                policyService.get(customer, policyNumber);

        return policyService.pay(policy, paymentRequest);
    }

    // =========================================================
    // FR5 - POLICY SEARCH AND PAGINATION
    // =========================================================

    /**
     * Searches customer policies using policy number,
     * customer name, or policy number with date of birth.
     *
     * Returns paginated search results.
     */
    @GetMapping("/search")
    public Page<PolicyDto> searchPolicies(
            Principal principal,

            @RequestParam(
                    name = "number",
                    required = false
            ) String policyNumber,

            @RequestParam(
                    name = "name",
                    required = false
            ) String customerName,

            @RequestParam(
                    name = "dob",
                    required = false
            )
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            ) LocalDate dateOfBirth,

            @RequestParam(
                    name = "page",
                    defaultValue = "0"
            ) int page) {

        Customer customer =
                policyService.customer(principal.getName());

        return policyService.search(
                customer,
                policyNumber,
                customerName,
                dateOfBirth,
                page
        );
    }
}