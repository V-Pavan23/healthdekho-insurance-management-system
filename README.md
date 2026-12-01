# HealthDekho — Insurance Management System

## 1. Project Overview

HealthDekho is a full-stack Insurance Management System developed as part of the FDE Capstone Project.

The application enables customers to manage registered insurance policies, explore available insurance products, receive personalized AI-powered recommendations, register new policies, record premium payments and search existing policies.

The implementation covers functional requirements FR-1 through FR-5. Claim management is outside the current project scope.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Java 21 |
| Backend Framework | Spring Boot 3.5.7 |
| Security | Spring Security |
| Data Access | Spring Data JPA and Hibernate |
| Database | PostgreSQL |
| AI Integration | Spring AI 1.1.0 |
| AI Provider | Amazon Bedrock |
| AI Models | Amazon Nova Lite (local) and Anthropic Claude Haiku 4.5 (production) |
| Frontend | React 19 |
| API Communication | Axios |
| Styling | Tailwind CSS and Custom CSS |
| Navigation | React Router |
| Animations | Motion |
| Icons | Lucide React |
| Build Tools | Maven and Vite |
| Backend Testing | JUnit 5 and Mockito |

## 3. Functional Requirements

### FR-1 — Customer Login and Dashboard

- Secure customer authentication using Spring Security and BCrypt.
- Display registered customer profile information.
- Display registered insurance policies.
- Display available insurance products.
- Exclude products already registered by the authenticated customer.

### FR-2 — AI-Powered Insurance Recommendations

- Capture customer date of birth, insurance goals, preferred policy term and insurance type.
- Calculate customer age and evaluate product eligibility.
- Generate personalized recommendations using Spring AI and Amazon Bedrock.
- Restrict recommendations to eligible, active and unregistered insurance products.
- Display recommendation reasons and suitability.
- Save recommended products, reasons and suitability in `policy_recommendations`.
- Support policy registration directly from recommendations.

### FR-3 — Insurance Policy Registration

- Prepopulate customer and selected insurance product information.
- Validate policy start date and customer age eligibility.
- Calculate policy maturity date and total premium payable.
- Generate a unique policy identifier.
- Automatically generate premium installment schedules.
- Prevent duplicate product registration.

### FR-4 — Premium Payment Management

- Retrieve registered policies using their unique policy identifiers.
- Display policy details and premium payment summaries.
- Display installment schedules, due dates and grace periods.
- Support partial, full and multiple installment payments.
- Apply a 10% penalty on outstanding premium amounts after the grace period.
- Prevent duplicate payment requests and overpayments.
- Maintain premium payment transaction history.
- Update installment and policy payment status.

### FR-5 — Policy Search

- Search by policy identifier.
- Search by customer name.
- Search by policy identifier and date of birth.
- Display matching policy and premium payment information.
- Return up to 20 policies per search results page.
- Restrict access to policies belonging to the authenticated customer.
- Display appropriate messages for invalid criteria and unmatched searches.

## 4. Application Architecture

The application follows a layered architecture:

**React Frontend → REST API Controllers → Service Layer → Repository Layer → PostgreSQL**

The AI recommendation service integrates with Amazon Bedrock through Spring AI.

Spring Security handles authentication and access control. Bean Validation and centralized exception handling support request validation and appropriate API error responses.

## 5. Database Design

[The PostgreSQL schema](schema%201.sql) defines seven tables:

1. `customers`
2. `insurance_products`
3. `customer_policies`
4. `premium_installments`
5. `premium_payments`
6. `policy_recommendations`
7. `insurance_claims`

Primary keys, foreign keys and database constraints maintain relationships and data integrity.

## 6. Prerequisites

Install the following software:

- Java Development Kit 21
- Apache Maven 3.9 or later
- Node.js 22 or later
- npm
- PostgreSQL
- Visual Studio Code or another suitable IDE
- AWS credentials with authorized Amazon Bedrock model invocation access

## 7. Database Setup

To match the backend's default local profile, start PostgreSQL and create the database:

```sql
CREATE DATABASE healthdekho_rds_test;
```

From the project root, apply [the schema](schema%201.sql) and then import [the instructor-provided dataset](data%201.sql):

```powershell
psql -h localhost -p 5432 -U postgres -d healthdekho_rds_test -v ON_ERROR_STOP=1 -f "schema 1.sql"
psql -h localhost -p 5432 -U postgres -d healthdekho_rds_test -v ON_ERROR_STOP=1 -f "data 1.sql"
```

Set the `DB_PASSWORD` environment variable in the PowerShell session used to start the backend. If you use a PostgreSQL role other than `postgres`, set `DB_USERNAME` and use the same role in the import commands. Hibernate validates the imported schema at startup.

## 8. Backend Configuration

[Shared settings](backend/src/main/resources/application.properties) apply to both profiles. [Local settings](backend/src/main/resources/application-local.properties) configure the local PostgreSQL connection. [Production settings](backend/src/main/resources/application-prod.properties) use AWS Secrets Manager for database credentials.

| Setting | Local default | Production default | Environment override |
|---|---|---|---|
| AWS Region | `ap-south-1` | `ap-south-1` | `AWS_REGION` |
| AI Provider | Bedrock Converse | Bedrock Converse | |
| Model Identifier | `apac.amazon.nova-lite-v1:0` | `global.anthropic.claude-haiku-4-5-20251001-v1:0` | `BEDROCK_CONVERSE_MODEL` |
| Temperature | 0.3 | 0.3 | |
| Maximum Tokens | 2000 | 2000 | |
| Backend Port | 8081 | 5000 | `SERVER_PORT` (local), `PORT` (production) |

Configure AWS credentials with permission to invoke the selected model before testing live recommendations.

## 9. Running the Backend

Open a PowerShell terminal from the project root:

```powershell
cd backend
mvn spring-boot:run
```

The backend runs at:

```text
http://localhost:8081
```

Ensure PostgreSQL is running before starting the backend.

## 10. Running the Frontend

Open another PowerShell terminal from the project root:

```powershell
cd frontend
npm ci
npm run dev
```

Open the application in a browser:

```text
http://localhost:5173
```

The Vite development proxy forwards API requests to the Spring Boot backend on port 8081.

## 11. Instructor-Provided Dataset

The dataset supplied by our instructor in [data 1.sql](data%201.sql) includes the following customers:

| Customer | Email | Address |
|---|---|---|
| Rahul Sharma | rahul@gmail.com | Delhi |
| Priya Verma | priya@gmail.com | Noida |
| Amit Kumar | amit@gmail.com | Gurgaon |
| Neha Singh | neha@gmail.com | Lucknow |
| Vikas Mehta | vikas@gmail.com | Jaipur |

The supplied SQL also includes these insurance products:

| Product Code | Policy Name | Type | Term | Premium |
|---|---|---|---:|---:|
| LIFE001 | Secure Life Plan | LIFE | 10 years | Rs. 850 monthly |
| HEALTH001 | Health Plus Plan | HEALTH | 5 years | Rs. 1,200 monthly |
| MOTOR001 | Motor Shield Plan | MOTOR | 1 year | Rs. 1,500 monthly |
| HEALTH002 | Family Health Plan | HEALTH | 5 years | Rs. 2,000 monthly |

Registered policies in the supplied dataset include:

- `HDK-2026-1001` - Rahul Sharma - Health Plus Plan
- `HDK-2026-1002` - Priya Verma - Secure Life Plan
- `HDK-2026-1003` - Amit Kumar - Motor Shield Plan

The dataset also includes premium installments, payments, policy recommendations and claim records.

For the local assessment, sign in with any customer email from the table above and the password `admin`. For example, use `rahul@gmail.com` with `admin`. An existing `INSURANCE_ADMIN_PASSWORD` environment variable overrides the local default. The production profile requires a separately configured password.

## 12. Business Rules

- Policy maturity date is calculated by adding the product term in years to the policy start date.
- Premium installment frequency is determined by the selected insurance product.
- The first premium installment is due on the policy start date.
- Each installment has a one-calendar-month grace period.
- A 10% penalty is applied to outstanding premium amounts after the grace period.
- Duplicate insurance product registration is prevented.
- Payment request identifiers help prevent duplicate transaction processing.
- Overpayments are rejected.
- A policy is marked fully paid only when all installments are settled.
- AI recommendations are restricted to eligible products available in the database.
- Customers can access only their own registered policies.
- Preferred policy terms are expressed in months.

## 13. Testing and Verification

### Backend Automated Tests

From the project root, run:

```powershell
cd backend
mvn clean test
```

| Test class | Total | Passed | Failures | Errors | Skipped |
|---|---:|---:|---:|---:|---:|
| `AiServiceTest` | 18 | 18 | 0 | 0 | 0 |
| `ApiControllerTest` | 23 | 23 | 0 | 0 | 0 |
| `PolicyPaymentTest` | 15 | 15 | 0 | 0 | 0 |
| `PolicySearchTest` | 14 | 14 | 0 | 0 | 0 |
| `PolicyServiceBusinessTest` | 17 | 17 | 0 | 0 | 0 |
| `PolicyServiceTest` | 9 | 9 | 0 | 0 | 0 |
| `SecurityConfigTest` | 17 | 14 | 0 | 0 | 3 |
| **Total** | **113** | **110** | **0** | **0** | **3** |

The three skipped security tests cover customer status, which is absent from the supplied schema. Maven writes the test results to `backend/target/surefire-reports` and the JaCoCo report to `backend/target/site/jacoco/index.html`.

The suite covers authentication and API routes, recommendation behavior with a mocked AI client, policy registration, installment and payment rules, and policy search. Live PostgreSQL, Amazon Bedrock and browser workflows require separate verification.

### Frontend Production Build

From the project root, run:

```powershell
cd frontend
npm ci
npm run build
```

Vite writes the production assets to `frontend/dist`. To include these assets in the Spring Boot JAR, run `mvn -Pfullstack package` from `backend` after building the frontend.

## 14. User Interface

The frontend provides a responsive insurance customer portal with:

- Customer login screen.
- Customer dashboard.
- AI recommendation interface.
- Policy registration form.
- Premium payment management.
- Payment transaction history.
- Policy search interface.
- Loading indicators and error messages.
- Status badges and payment progress indicators.
- HealthDekho branding and favicon.

## 15. Security and Implementation Limitations

- The backend hashes the configured assessment password with BCrypt at startup.
- HTTP Basic authentication is used for local demonstration.
- HTTPS is required for deployment outside localhost.
- Authentication is maintained in frontend memory, so refreshing the browser requires login again.
- Premium payments are simulated transaction records; no real money is transferred.
- AI functionality depends on valid AWS credentials and Amazon Bedrock availability.
- Payment summaries may include overdue penalties, while scheduled premium progress excludes amounts above scheduled installment values.
- Claim management is excluded from the current implementation.

## 16. Project Conclusion

HealthDekho demonstrates the integration of Java full-stack development, relational database management, secure REST APIs and generative AI.

The application implements the five specified functional workflows, including customer authentication, personalized insurance recommendations, policy registration, premium payment management and policy search.