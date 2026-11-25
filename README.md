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
| AI Model | Amazon Nova Lite |
| Frontend | React 19 |
| API Communication | Axios |
| Styling | Tailwind CSS and Custom CSS |
| Navigation | React Router |
| Animations | Motion |
| Icons | Lucide React |
| Build Tools | Maven and Vite |
| Backend Testing | JUnit |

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
- Persist recommendation requests and results for auditability.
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
- Support paginated search results.
- Restrict access to policies belonging to the authenticated customer.
- Display appropriate messages for invalid criteria and unmatched searches.

## 4. Application Architecture

The application follows a layered architecture:

**React Frontend → REST API Controllers → Service Layer → Repository Layer → PostgreSQL**

The AI recommendation service integrates with Amazon Bedrock through Spring AI.

Spring Security handles authentication and access control. Bean Validation and centralized exception handling support request validation and appropriate API error responses.

## 5. Database Design

The application uses seven primary database tables:

1. customer
2. insurance_product
3. customer_policy
4. premium_installment
5. premium_payment
6. ai_recommendation_request
7. ai_recommendation_item

Primary keys, foreign keys and database constraints maintain relationships and data integrity.

Additional implementation fields support penalty accounting and AI prompt auditability.

Refer to SCHEMA.md for detailed database documentation.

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

Start the PostgreSQL server and create the application database:

```sql
CREATE DATABASE healthdekho;
```

Database configuration:

| Property | Value |
|---|---|
| Host | localhost |
| Port | 5432 |
| Database | healthdekho |
| Username | postgres |

Configure the database password in the backend application.properties file.

Hibernate automatically creates or updates the database tables during application startup.

Sample customers, insurance products, policies, installment schedules and payment records are seeded automatically.

## 8. Backend Configuration

The backend configuration file is located at:

```text
backend/src/main/resources/application.properties
```

Amazon Bedrock configuration:

| Property | Value |
|---|---|
| AWS Region | ap-south-1 |
| AI Provider | bedrock-converse |
| Model Identifier | apac.amazon.nova-lite-v1:0 |
| Temperature | 0.3 |
| Maximum Tokens | 2000 |
| Backend Port | 8081 |

Configure authorized AWS credentials before testing AI recommendations.

Real AWS credentials must not be committed to public repositories or distributed in submission archives. Use environment variables for shared deployments.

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

## 11. Demo Customer Accounts

| Customer | Email | Password |
|---|---|---|
| Aarav Sharma | aarav.sharma@example.com | Demo@123 |
| Meera Iyer | meera.iyer@example.com | Demo@123 |
| Rohan Verma | rohan.verma@example.com | Demo@123 |

These accounts are intended exclusively for local demonstration and functional testing.

## 12. Business Rules

- Policy maturity date is calculated as the policy start date plus the policy term minus one day.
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

### Backend Unit Tests

Run:

```powershell
cd backend
mvn test
```

The previous local test execution completed successfully:

- Tests executed: 9
- Failures: 0
- Errors: 0
- Skipped: 0

### Frontend Production Build

Run:

```powershell
cd frontend
npm run build
```

The frontend production build was completed successfully during development. A final build should be executed after the latest UI changes.

### Functional Verification

| Test Scenario | Result |
|---|---|
| Valid customer authentication | Passed |
| Invalid customer authentication | Passed |
| Customer dashboard retrieval | Passed |
| Registered product exclusion | Passed |
| AI recommendation generation | Passed |
| AI recommendation persistence | Passed |
| No eligible recommendation handling | Passed |
| Policy registration | Passed |
| Duplicate registration prevention | Passed |
| Invalid start date validation | Passed |
| Age eligibility validation | Passed |
| Premium installment generation | Passed |
| Partial premium payment | Passed |
| Full premium payment | Passed |
| Multiple installment payments | Passed |
| Duplicate payment prevention | Passed |
| Overpayment prevention | Passed |
| Overdue penalty calculation | Passed |
| Overdue penalty payment recording | Passed |
| Payment history retrieval | Passed |
| Policy identifier search | Passed |
| Customer name search | Passed |
| Policy identifier and DOB search | Passed |
| Invalid search criteria | Passed |
| No matching policy handling | Passed |
| Customer policy access isolation | Passed |
| Pagination boundary verification | Passed |

These results represent the local development test scenarios executed during implementation. They do not constitute exhaustive production testing.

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

- Customer passwords are stored using BCrypt hashing.
- HTTP Basic authentication is used for local demonstration.
- HTTPS is required for deployment outside localhost.
- Authentication is maintained in frontend memory, so refreshing the browser requires login again.
- Premium payments are simulated transaction records; no real money is transferred.
- AI functionality depends on valid AWS credentials and Amazon Bedrock availability.
- Hibernate automatic schema updates are intended for development and demonstration.
- Payment summaries may include overdue penalties, while scheduled premium progress excludes amounts above scheduled installment values.
- Pagination boundaries have been tested, but multiple populated result pages have not been verified.
- Claim management is excluded from the current implementation.

## 16. Project Conclusion

HealthDekho demonstrates the integration of Java full-stack development, relational database management, secure REST APIs and generative AI.

The application implements the five specified functional workflows, including customer authentication, personalized insurance recommendations, policy registration, premium payment management and policy search.