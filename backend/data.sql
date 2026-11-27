-- HealthDekho Insurance Management System
-- Local development sample data only
-- Do not execute against shared AWS RDS

BEGIN;

INSERT INTO public.insurance_product (
    product_code,
    policy_name,
    policy_type,
    term_months,
    premium_frequency,
    premium_amount,
    sum_insured,
    min_entry_age,
    max_entry_age,
    active
)
VALUES
(
    'HD-TERM-001',
    'HealthDekho Secure Term',
    'TERM',
    240,
    'MONTHLY',
    1250.00,
    5000000.00,
    18,
    60,
    TRUE
),
(
    'HD-HEALTH-001',
    'HealthDekho Family Health',
    'HEALTH',
    12,
    'YEARLY',
    18000.00,
    1000000.00,
    18,
    65,
    TRUE
),
(
    'HD-SAV-001',
    'HealthDekho Smart Savings',
    'SAVINGS',
    120,
    'QUARTERLY',
    7500.00,
    1500000.00,
    21,
    55,
    TRUE
)
ON CONFLICT (product_code) DO NOTHING;

COMMIT;