package com.healthdekho;

import com.healthdekho.ai.AiService;
import com.healthdekho.config.SecurityConfig;
import com.healthdekho.controller.ApiController;
import com.healthdekho.controller.SpaController;
import com.healthdekho.dto.Detail;
import com.healthdekho.entity.Customer;
import com.healthdekho.entity.Policy;
import com.healthdekho.repository.Customers;
import com.healthdekho.service.PolicyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {ApiController.class, SpaController.class},
        properties = "INSURANCE_ADMIN_PASSWORD=mock-mvc-test-password")
@Import(SecurityConfig.class)
class ApiControllerTest {

    private static final String EMAIL = "customer@example.test";
    private static final String PASSWORD = "mock-mvc-test-password";

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private PolicyService policies;

    @MockitoBean
    private AiService ai;

    @MockitoBean
    private Customers customers;

    private final Customer customer = mock(Customer.class);

    @BeforeEach
    void authenticateKnownCustomer() {
        when(customers.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
    }

    @Test
    void returnsProfileForAuthenticatedCustomer() throws Exception {
        when(policies.customer(EMAIL)).thenReturn(customer);
        when(customer.getEmail()).thenReturn(EMAIL);
        when(customer.getFullName()).thenReturn("Test Customer");

        mvc.perform(get("/api/profile").header("Authorization", basic(EMAIL, PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(EMAIL))
                .andExpect(jsonPath("$.fullName").value("Test Customer"));
    }

    @Test
    void rejectsMissingCredentials() throws Exception {
        mvc.perform(get("/api/profile")).andExpect(status().isUnauthorized());
        verifyNoInteractions(policies);
    }

    @Test
    void rejectsIncorrectPassword() throws Exception {
        mvc.perform(get("/api/profile").header("Authorization", basic(EMAIL, "wrong")))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(policies);
    }

    @Test
    void rejectsUnknownCustomer() throws Exception {
        mvc.perform(get("/api/profile").header("Authorization", basic("other@example.test", PASSWORD)))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(policies);
    }

    @Test
    void returnsRegisteredPoliciesForPrincipal() throws Exception {
        when(policies.getRegisteredPolicies(EMAIL)).thenReturn(List.of());
        mvc.perform(get("/api/policies").header("Authorization", basic(EMAIL, PASSWORD)))
                .andExpect(status().isOk()).andExpect(content().json("[]"));
        verify(policies).getRegisteredPolicies(EMAIL);
    }

    @Test
    void returnsAvailableProductsForPrincipal() throws Exception {
        when(policies.customer(EMAIL)).thenReturn(customer);
        when(policies.available(customer)).thenReturn(List.of());
        mvc.perform(get("/api/products").header("Authorization", basic(EMAIL, PASSWORD)))
                .andExpect(status().isOk()).andExpect(content().json("[]"));
        verify(policies).available(customer);
    }

    @Test
    void delegatesValidRecommendationRequest() throws Exception {
        when(ai.recommend(eq(EMAIL), any())).thenReturn(List.of());
        mvc.perform(post("/api/recommendations").header("Authorization", basic(EMAIL, PASSWORD))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"preferredTerm\":5}"))
                .andExpect(status().isOk()).andExpect(content().json("[]"));
        verify(ai).recommend(eq(EMAIL), argThat(input -> input.preferredTerm() == 5));
    }

    @Test
    void rejectsNonPositiveRecommendationTerm() throws Exception {
        mvc.perform(post("/api/recommendations").header("Authorization", basic(EMAIL, PASSWORD))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"preferredTerm\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("preferredTerm")));
        verifyNoInteractions(ai);
    }

    @Test
    void returnsCreatedForValidRegistration() throws Exception {
        when(policies.customer(EMAIL)).thenReturn(customer);
        Policy policy = new Policy();
        when(policies.register(eq(customer), any())).thenReturn(policy);
        mvc.perform(post("/api/policies").header("Authorization", basic(EMAIL, PASSWORD))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":7,\"startDate\":\"2030-01-01\"}"))
                .andExpect(status().isCreated());
        verify(policies).register(eq(customer), argThat(registration ->
                registration.productId() == 7L && registration.startDate().equals(LocalDate.of(2030, 1, 1))));
        verify(policies).dto(policy);
    }

    @Test
    void rejectsMissingRegistrationFields() throws Exception {
        mvc.perform(post("/api/policies").header("Authorization", basic(EMAIL, PASSWORD))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("productId")))
                .andExpect(jsonPath("$.message", containsString("startDate")));
        verifyNoInteractions(policies);
    }

    @Test
    void returnsDetailForOwnedPolicy() throws Exception {
        when(policies.customer(EMAIL)).thenReturn(customer);
        Policy policy = new Policy();
        when(policies.get(customer, "P-1")).thenReturn(policy);
        when(policies.detail(policy)).thenReturn(new Detail(null, List.of(), List.of()));
        mvc.perform(get("/api/policies/P-1").header("Authorization", basic(EMAIL, PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.installments").isEmpty())
                .andExpect(jsonPath("$.history").isEmpty());
        verify(policies).get(customer, "P-1");
    }

    @Test
    void delegatesPaymentWithTwoInstallmentLines() throws Exception {
        when(policies.customer(EMAIL)).thenReturn(customer);
        Policy policy = new Policy();
        when(policies.get(customer, "P-1")).thenReturn(policy);
        when(policies.pay(eq(policy), any())).thenReturn(new Detail(null, List.of(), List.of()));
        mvc.perform(post("/api/policies/P-1/payments").header("Authorization", basic(EMAIL, PASSWORD))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"requestId":"00000000-0000-0000-0000-000000000001","paymentMethod":"CARD",
                                 "lines":[{"installmentId":1,"amount":10.00},{"installmentId":2,"amount":20.00}]}
                                """))
                .andExpect(status().isOk());
        verify(policies).pay(eq(policy), argThat(request -> request.lines().size() == 2));
    }

    @Test
    void rejectsInvalidNestedPaymentAmount() throws Exception {
        mvc.perform(post("/api/policies/P-1/payments").header("Authorization", basic(EMAIL, PASSWORD))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"requestId":"00000000-0000-0000-0000-000000000001","paymentMethod":"CARD",
                                 "lines":[{"installmentId":1,"amount":0}]}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("lines[0].amount")));
        verifyNoInteractions(policies);
    }

    @Test
    void bindsDateAndPageAndReturnsEmptySearchResults() throws Exception {
        when(policies.customer(EMAIL)).thenReturn(customer);
        LocalDate dob = LocalDate.of(1990, 1, 1);
        when(policies.search(customer, "P-1", null, dob, 2)).thenReturn(Page.empty());
        mvc.perform(get("/api/search").header("Authorization", basic(EMAIL, PASSWORD))
                        .param("number", "P-1").param("dob", "1990-01-01").param("page", "2"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content").isEmpty());
        verify(policies).search(customer, "P-1", null, dob, 2);
    }

    @Test
    void returnsBusinessErrorMessage() throws Exception {
        when(policies.customer(EMAIL)).thenReturn(customer);
        when(policies.search(customer, null, null, null, 0))
                .thenThrow(PolicyService.bad("Search criteria are required"));
        mvc.perform(get("/api/search").header("Authorization", basic(EMAIL, PASSWORD)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Search criteria are required"));
    }

    @Test
    void sanitizesDatabaseConflict() throws Exception {
        when(policies.customer(EMAIL)).thenReturn(customer);
        when(policies.register(eq(customer), any()))
                .thenThrow(new DataIntegrityViolationException("internal constraint details"));
        mvc.perform(post("/api/policies").header("Authorization", basic(EMAIL, PASSWORD))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":7,\"startDate\":\"2030-01-01\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Database constraint violation or duplicate registration"));
    }

    @Test
    void sanitizesDatabaseUnavailableError() throws Exception {
        when(policies.customer(EMAIL)).thenThrow(new DataAccessResourceFailureException("internal details"));
        mvc.perform(get("/api/profile").header("Authorization", basic(EMAIL, PASSWORD)))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value("Database operation failed"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"/login", "/dashboard", "/recommendations", "/registration", "/payments", "/search"})
    void forwardsPublicReactRoute(String route) throws Exception {
        mvc.perform(get(route)).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
    }

    private static String basic(String email, String password) {
        return "Basic " + Base64.getEncoder()
                .encodeToString((email + ":" + password).getBytes(StandardCharsets.UTF_8));
    }
}
