package com.healthdekho;
import java.time.*; import java.math.*; import java.util.*; import jakarta.validation.constraints.*;
record Profile(String fullName,LocalDate dateOfBirth,String phone,String email){}
record ProductDto(Long id,String productCode,String policyName,String policyType,int termMonths,String premiumFrequency,BigDecimal premiumAmount,BigDecimal sumInsured,int minEntryAge,int maxEntryAge){}
record PolicyDto(String policyNumber,String customerName,LocalDate dateOfBirth,String policyName,String policyType,int termMonths,LocalDate startDate,LocalDate maturityDate,String premiumFrequency,BigDecimal premiumAmount,BigDecimal sumInsured,String status,BigDecimal totalPremiumPayable,BigDecimal totalPremiumPaid,BigDecimal remainingPremium,String paymentStatus){}
record Registration(@NotNull Long productId,@NotNull LocalDate startDate,Long recommendationItemId){}
record InstallmentDto(Long id,int installmentNumber,LocalDate dueDate,LocalDate gracePeriodEndDate,BigDecimal scheduledAmount,BigDecimal paidAmount,BigDecimal penalty,BigDecimal outstanding,String paymentStatus){}
record PaymentDto(String transactionReference,Long installmentId,LocalDate paymentDate,BigDecimal amountPaid,BigDecimal penaltyAmount,String paymentMethod){}
record PaymentLine(@NotNull Long installmentId,@NotNull @DecimalMin("0.01") @Digits(integer=17,fraction=2) BigDecimal amount){}
record PaymentRequest(@NotNull UUID requestId,@NotEmpty List<@jakarta.validation.Valid PaymentLine> lines,@NotBlank String paymentMethod){}
record Detail(PolicyDto policy,List<InstallmentDto> installments,List<PaymentDto> history){}
record AiInput(@PastOrPresent LocalDate dateOfBirth,@Size(max=2000) String insuranceGoals,@Positive Integer preferredTerm,String preferredPolicyType){}
record AiChoice(String productCode,String recommendationReason,String suitability){}
record AiOutput(List<AiChoice> recommendations){}
record RecommendationDto(Long itemId,ProductDto product,String recommendationReason,String suitability){}
