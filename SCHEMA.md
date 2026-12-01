# HealthDekho Database Schema

[The PostgreSQL schema](schema%201.sql) defines seven tables. Each uses a `BIGINT GENERATED ALWAYS AS IDENTITY` primary key. The backend uses Spring Data JPA and Hibernate for the customer, product, policy, installment, payment and recommendation workflows. The schema and dataset also include claim records. Claim management is outside the application's FR-1 through FR-5 scope.

## Setup

The local profile connects to `healthdekho_rds_test` on `localhost:5432`. Apply [schema 1.sql](schema%201.sql), then import the instructor-provided [data 1.sql](data%201.sql). The dataset includes five customers, four products, three registered policies, and related installment, payment, recommendation and claim records. Hibernate validates the schema at startup. For commands and connection settings, see [Database Setup](README.md#7-database-setup).

Customer sign-in uses the email in `customers`. The local assessment profile defaults to the shared password `admin`, and `INSURANCE_ADMIN_PASSWORD` can override it.

## Tables

### `customers`

Customer profiles. Email is unique and the date of birth must be on or before the current date.

| Column | Type | Definition |
|---|---|---|
| `customer_id` | `BIGINT` | GENERATED ALWAYS AS IDENTITY PRIMARY KEY |
| `customer_name` | `VARCHAR(100)` | NOT NULL |
| `date_of_birth` | `DATE` | NOT NULL |
| `email` | `VARCHAR(150)` | UNIQUE NOT NULL |
| `phone_number` | `VARCHAR(15)` | NOT NULL |
| `address` | `VARCHAR(250)` |  |
| `created_at` | `TIMESTAMP` | DEFAULT CURRENT_TIMESTAMP |

### `insurance_products`

Product catalog. Product codes are unique. Policy terms, coverage amounts and premiums must be positive. The frequency is monthly, quarterly, half-yearly or yearly. Entry ages must be nonnegative and ordered.

| Column | Type | Definition |
|---|---|---|
| `product_id` | `BIGINT` | GENERATED ALWAYS AS IDENTITY PRIMARY KEY |
| `product_code` | `VARCHAR(30)` | UNIQUE NOT NULL |
| `policy_name` | `VARCHAR(150)` | NOT NULL |
| `policy_type` | `VARCHAR(50)` | NOT NULL |
| `policy_term_years` | `INTEGER` | NOT NULL |
| `sum_insured` | `NUMERIC(15,2)` | NOT NULL |
| `premium_frequency` | `VARCHAR(20)` | NOT NULL |
| `premium_amount` | `NUMERIC(15,2)` | NOT NULL |
| `min_entry_age` | `INTEGER` | DEFAULT 18 |
| `max_entry_age` | `INTEGER` | DEFAULT 65 |
| `active` | `BOOLEAN` | DEFAULT TRUE |

### `customer_policies`

Registered policies with the term and pricing at registration. Both the policy number and the customer/product pair are unique. Maturity must follow the start date. The policy status values are `ACTIVE`, `LAPSED` and `MATURED`.

| Column | Type | Definition |
|---|---|---|
| `policy_id` | `BIGINT` | GENERATED ALWAYS AS IDENTITY PRIMARY KEY |
| `policy_number` | `VARCHAR(40)` | UNIQUE NOT NULL |
| `customer_id` | `BIGINT` | NOT NULL, references `customers.customer_id` |
| `product_id` | `BIGINT` | NOT NULL, references `insurance_products.product_id` |
| `policy_start_date` | `DATE` | NOT NULL |
| `policy_maturity_date` | `DATE` | NOT NULL |
| `policy_term_years` | `INTEGER` | NOT NULL |
| `premium_frequency` | `VARCHAR(20)` | NOT NULL |
| `premium_amount` | `NUMERIC(15,2)` | NOT NULL |
| `sum_insured` | `NUMERIC(15,2)` | NOT NULL |
| `total_premium_payable` | `NUMERIC(15,2)` | NOT NULL |
| `policy_status` | `VARCHAR(20)` | DEFAULT 'ACTIVE' |
| `created_at` | `TIMESTAMP` | DEFAULT CURRENT_TIMESTAMP |

### `premium_installments`

Scheduled premiums and payment progress. The installment number is positive and unique within each policy. The grace period ends on or after the due date. Scheduled premiums must be positive. Penalties and payments to date must be nonnegative. Status values are `PENDING`, `PARTIALLY_PAID`, `PAID` and `OVERDUE`.

| Column | Type | Definition |
|---|---|---|
| `installment_id` | `BIGINT` | GENERATED ALWAYS AS IDENTITY PRIMARY KEY |
| `policy_id` | `BIGINT` | NOT NULL, references `customer_policies.policy_id` |
| `installment_number` | `INTEGER` | NOT NULL |
| `due_date` | `DATE` | NOT NULL |
| `grace_period_end_date` | `DATE` | NOT NULL |
| `premium_amount` | `NUMERIC(15,2)` | NOT NULL |
| `penalty_amount` | `NUMERIC(15,2)` | DEFAULT 0 |
| `amount_paid` | `NUMERIC(15,2)` | DEFAULT 0 |
| `payment_status` | `VARCHAR(20)` | DEFAULT 'PENDING' |

### `premium_payments`

Payments record premium and penalty amounts separately. The premium portion must be positive and the penalty portion must be nonnegative. Transaction references are unique when supplied.

| Column | Type | Definition |
|---|---|---|
| `payment_id` | `BIGINT` | GENERATED ALWAYS AS IDENTITY PRIMARY KEY |
| `installment_id` | `BIGINT` | NOT NULL, references `premium_installments.installment_id` |
| `receipt_number` | `VARCHAR(50)` | NOT NULL |
| `payment_date` | `DATE` | NOT NULL |
| `premium_paid` | `NUMERIC(15,2)` | NOT NULL |
| `penalty_paid` | `NUMERIC(15,2)` | DEFAULT 0 |
| `payment_method` | `VARCHAR(30)` |  |
| `transaction_reference` | `VARCHAR(100)` | UNIQUE |
| `created_at` | `TIMESTAMP` | DEFAULT CURRENT_TIMESTAMP |

### `policy_recommendations`

Each recommendation links one customer to one product and records the reason, suitability and model identifier. Customer age must be nonnegative.

| Column | Type | Definition |
|---|---|---|
| `recommendation_id` | `BIGINT` | GENERATED ALWAYS AS IDENTITY PRIMARY KEY |
| `customer_id` | `BIGINT` | NOT NULL, references `customers.customer_id` |
| `product_id` | `BIGINT` | NOT NULL, references `insurance_products.product_id` |
| `customer_goal` | `VARCHAR(500)` |  |
| `customer_age` | `INTEGER` | NOT NULL |
| `recommendation_reason` | `TEXT` | NOT NULL |
| `suitability_description` | `TEXT` |  |
| `ai_model` | `VARCHAR(100)` |  |
| `created_at` | `TIMESTAMP` | DEFAULT CURRENT_TIMESTAMP |

### `insurance_claims`

Claim records linked to a policy and customer. Claim numbers are unique and claim amounts must be positive. The schema constrains document, premium compliance and claim status values.

| Column | Type | Definition |
|---|---|---|
| `claim_id` | `BIGINT` | GENERATED ALWAYS AS IDENTITY PRIMARY KEY |
| `claim_number` | `VARCHAR(50)` | UNIQUE NOT NULL |
| `policy_id` | `BIGINT` | NOT NULL, references `customer_policies.policy_id` |
| `customer_id` | `BIGINT` | NOT NULL, references `customers.customer_id` |
| `claim_date` | `DATE` | NOT NULL |
| `claim_amount` | `NUMERIC(15,2)` | NOT NULL |
| `claim_description` | `TEXT` | NOT NULL |
| `documents_attached` | `BOOLEAN` | DEFAULT FALSE |
| `document_status` | `VARCHAR(30)` | DEFAULT 'PENDING' |
| `premium_compliance_status` | `VARCHAR(30)` | DEFAULT 'PENDING' |
| `ai_assessment_summary` | `TEXT` |  |
| `claim_status` | `VARCHAR(30)` | DEFAULT 'SUBMITTED' |
| `decision_reason` | `TEXT` |  |
| `approver_id` | `VARCHAR(100)` |  |
| `decision_timestamp` | `TIMESTAMP` |  |
| `created_at` | `TIMESTAMP` | DEFAULT CURRENT_TIMESTAMP |

## Relationships

```mermaid
erDiagram
    customers ||--o{ customer_policies : customer_id
    insurance_products ||--o{ customer_policies : product_id
    customer_policies ||--o{ premium_installments : policy_id
    premium_installments ||--o{ premium_payments : installment_id
    customers ||--o{ policy_recommendations : customer_id
    insurance_products ||--o{ policy_recommendations : product_id
    customer_policies ||--o{ insurance_claims : policy_id
    customers ||--o{ insurance_claims : customer_id
```
