# HealthDekho — Database Schema Documentation

## 1. Database Overview

The HealthDekho Insurance Management System uses PostgreSQL as its relational database.

The database design follows Section 5.2 of the FDE Capstone Project assessment and contains seven primary tables.

All seven tables use BIGINT identity primary keys.

Spring Data JPA and Hibernate manage entity persistence and database relationships.

## 2. Database Configuration

| Property | Value |
|---|---|
| Database Management System | PostgreSQL |
| Database Name | healthdekho |
| Host | localhost |
| Port | 5432 |
| ORM Framework | Hibernate |
| Data Access | Spring Data JPA |
| Schema Management | Hibernate DDL Update |

## 3. Database Tables

### 3.1 customer

Stores registered customer information and authentication details.

| Column | Purpose |
|---|---|
| customer_id | Primary key |
| email | Customer email and login identifier |
| password_hash | BCrypt-encoded password |
| full_name | Customer full name |
| date_of_birth | Customer date of birth |
| phone | Customer contact number |
| status | Customer account status |
| created_at | Record creation timestamp |
| updated_at | Record update timestamp |

### 3.2 insurance_product

Stores the available insurance product catalog.

| Column | Purpose |
|---|---|
| product_id | Primary key |
| product_code | Unique insurance product code |
| policy_name | Insurance policy name |
| policy_type | Insurance category |
| term_months | Policy duration in months |
| premium_frequency | Premium payment frequency |
| premium_amount | Scheduled premium amount |
| sum_insured | Insurance coverage amount |
| min_entry_age | Minimum eligible entry age |
| max_entry_age | Maximum eligible entry age |
| active | Product availability indicator |

### 3.3 customer_policy

Stores insurance policies registered by customers.

| Column | Purpose |
|---|---|
| policy_id | Primary key |
| policy_number | Unique policy identifier |
| customer_id | Foreign key referencing customer |
| product_id | Foreign key referencing insurance_product |
| start_date | Policy commencement date |
| maturity_date | Policy maturity date |
| premium_frequency | Registered premium frequency |
| premium_amount | Registered premium amount |
| sum_insured | Registered insurance coverage |
| total_premium_payable | Total scheduled premium amount |
| status | Policy status |
| created_at | Policy registration timestamp |

### 3.4 premium_installment

Stores the scheduled premium installments associated with registered policies.

| Column | Purpose |
|---|---|
| installment_id | Primary key |
| policy_id | Foreign key referencing customer_policy |
| installment_number | Sequential installment number |
| due_date | Scheduled payment due date |
| grace_period_end_date | End of the payment grace period |
| scheduled_amount | Scheduled installment amount |
| paid_amount | Amount paid against the installment |
| payment_status | Current installment payment status |
| penalty | Additional implementation field for penalty accounting |

### 3.5 premium_payment

Stores recorded premium payment transactions.

| Column | Purpose |
|---|---|
| payment_id | Primary key |
| installment_id | Foreign key referencing premium_installment |
| transaction_reference | Unique transaction reference |
| payment_date | Recorded payment date |
| amount_paid | Recorded payment amount |
| penalty_amount | Recorded penalty amount |
| payment_method | Selected payment method |
| created_at | Transaction creation timestamp |

### 3.6 ai_recommendation_request

Stores customer AI recommendation requests and model metadata.

| Column | Purpose |
|---|---|
| recommendation_request_id | Primary key |
| customer_id | Foreign key referencing customer |
| insurance_goals | Customer insurance goals and preferences |
| preferred_term | Preferred policy term in months |
| preferred_policy_type | Preferred insurance category |
| calculated_age | Calculated customer age |
| model_name | Configured AI model identifier |
| model_version | Model version metadata |
| prompt_version | Recommendation prompt version |
| requested_at | Recommendation request timestamp |
| prompt | Additional implementation field for prompt auditability |

### 3.7 ai_recommendation_item

Stores individual insurance product recommendations generated for a request.

| Column | Purpose |
|---|---|
| recommendation_item_id | Primary key |
| recommendation_request_id | Foreign key referencing ai_recommendation_request |
| product_id | Foreign key referencing insurance_product |
| rank_order | Recommendation ranking |
| recommendation_reason | AI-generated recommendation explanation |
| suitability | Recommendation suitability classification |
| selected_for_registration | Indicates whether the recommendation was used for registration |

## 4. Foreign Key Relationships

| Child Table | Foreign Key | Parent Table |
|---|---|---|
| customer_policy | customer_id | customer |
| customer_policy | product_id | insurance_product |
| premium_installment | policy_id | customer_policy |
| premium_payment | installment_id | premium_installment |
| ai_recommendation_request | customer_id | customer |
| ai_recommendation_item | recommendation_request_id | ai_recommendation_request |
| ai_recommendation_item | product_id | insurance_product |

Each relationship is many-to-one from the child table to its parent table.

There are no direct foreign key relationships between premium installments and AI recommendation tables.

## 5. Entity Relationship Diagram

```mermaid
erDiagram
    CUSTOMER ||--o{ CUSTOMER_POLICY : owns
    INSURANCE_PRODUCT ||--o{ CUSTOMER_POLICY : registered_as
    CUSTOMER_POLICY ||--o{ PREMIUM_INSTALLMENT : schedules
    PREMIUM_INSTALLMENT ||--o{ PREMIUM_PAYMENT : receives
    CUSTOMER ||--o{ AI_RECOMMENDATION_REQUEST : requests
    AI_RECOMMENDATION_REQUEST ||--o{ AI_RECOMMENDATION_ITEM : contains
    INSURANCE_PRODUCT ||--o{ AI_RECOMMENDATION_ITEM : references
```

## 6. Data Integrity and Business Rules

- Primary keys uniquely identify database records.
- Foreign keys maintain relationships between associated entities.
- Customer email addresses identify registered customer accounts.
- Policy identifiers uniquely identify registered insurance policies.
- Duplicate customer and insurance product registrations are prevented.
- Transaction references support duplicate payment prevention.
- Monetary values are handled using Java BigDecimal.
- Installment schedules are generated during policy registration.
- Payment records are associated with individual installments.
- AI recommendation items reference existing insurance products.
- Recommendation selection is recorded when registration is completed through an AI recommendation.

## 7. Additional Implementation Columns

Two additional columns support the specified business requirements.

| Table | Column | Purpose |
|---|---|---|
| premium_installment | penalty | Supports overdue penalty accounting and prevents repeated penalty assessment |
| ai_recommendation_request | prompt | Supports AI recommendation auditability |

These columns are implementation extensions to the assessment schema. They do not introduce additional functional modules.

## 8. Database Initialization

Hibernate creates or updates the database schema during application startup.

The Seed.java component initializes sample data for local demonstration, including:

- Three demo customer accounts.
- Three insurance products.
- Two sample registered insurance policies.
- Associated premium installment schedules.
- Sample premium payment transactions.

Customer passwords are stored using BCrypt encoding.

AI recommendation records are generated through the recommendation workflow.

## 9. Database Runtime Verification

The following database operations were verified during local development using PostgreSQL.

| Verification | Result |
|---|---|
| Creation of all seven tables | Passed |
| Customer data initialization | Passed |
| Insurance product initialization | Passed |
| Sample policy initialization | Passed |
| Policy registration persistence | Passed |
| Premium installment generation | Passed |
| Partial payment persistence | Passed |
| Multiple installment payment persistence | Passed |
| Full payment status update | Passed |
| Overdue penalty calculation | Passed |
| Overdue penalty payment persistence | Passed |
| AI recommendation request persistence | Passed |
| AI recommendation item persistence | Passed |
| Recommendation registration selection update | Passed |
| Policy search retrieval | Passed |
| Customer policy access isolation | Passed |

These results reflect the local development scenarios executed during implementation and do not represent exhaustive database testing.

## 10. Implementation Scope

The database contains the seven primary tables required for FR-1 through FR-5.

Entity mappings are implemented in Entities.java, with database access managed through Spring Data JPA repositories.

Claim management tables and functionality are excluded from the current project scope.