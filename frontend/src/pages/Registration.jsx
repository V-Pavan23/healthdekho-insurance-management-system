import { useState } from "react";

import {
    useLocation,
    useNavigate,
} from "react-router-dom";

import {
    motion,
    useReducedMotion,
} from "motion/react";

import { toast } from "sonner";

import {
    UserRound,
    ShieldCheck,
    CalendarDays,
    Wallet,
    FileCheck,
    CheckCircle2,
    ArrowLeft,
    ArrowRight,
    AlertCircle,
    LockKeyhole,
    Sparkles,
} from "lucide-react";

import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
    formatCurrency,
    formatDate,
    formatStatus,
    getToday,
    calculateMaturityDate,
    calculateTotalPremium,
} from "../utils/formatters";

import EmptyState from "../components/EmptyState";


/* =========================================================
   REUSABLE READ-ONLY REGISTRATION FIELD
   ========================================================= */

function ReadOnlyField({ label, value }) {
    return (
        <label className="form-group min-w-0">

            <span className="form-label">
                {label}
            </span>

            <div className="relative">

                <input
                    type="text"
                    value={value ?? ""}
                    title={String(value ?? "")}
                    className="
                        form-control
                        !min-h-[50px]
                        !rounded-xl
                        !pr-11
                    "
                    readOnly
                />

                {/* Read-only field indicator */}
                <LockKeyhole
                    size={15}
                    strokeWidth={1.8}
                    className="
                        pointer-events-none
                        absolute right-4
                        top-1/2
                        -translate-y-1/2
                        text-slate-400
                    "
                    aria-hidden="true"
                />

            </div>

        </label>
    );
}


/* =========================================================
   REUSABLE REGISTRATION SECTION HEADING
   ========================================================= */

function SectionHeading({
    icon: Icon,
    title,
    description,
}) {
    return (
        <div className="mb-7 flex items-center gap-4">

            <div
                className="
                    flex h-12 w-12 shrink-0
                    items-center justify-center
                    rounded-[14px]
                    border border-teal-100
                    bg-teal-50
                    text-teal-700
                "
            >
                <Icon
                    size={24}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </div>

            <div className="min-w-0">

                <h2 className="section-title">
                    {title}
                </h2>

                <p className="section-description">
                    {description}
                </p>

            </div>

        </div>
    );
}


/* =========================================================
   DECORATIVE REGISTRATION ILLUSTRATION
   ========================================================= */

function RegistrationIllustration() {
    return (
        <div
            className="
                relative hidden h-[180px]
                w-[180px] shrink-0
                items-center justify-center
                md:flex
            "
            aria-hidden="true"
        >

            {/* Ambient background lighting */}
            <div
                className="
                    absolute h-36 w-36
                    rounded-full
                    bg-teal-400/20
                    blur-3xl
                "
            />

            {/* Decorative outer orbit */}
            <div
                className="
                    absolute h-[176px] w-[176px]
                    rounded-full
                    border border-teal-300/10
                "
            />

            {/* Decorative inner orbit */}
            <div
                className="
                    absolute h-[148px] w-[148px]
                    rounded-full
                    border border-dashed
                    border-teal-300/25
                "
            />

            {/* Main registration symbol */}
            <div
                className="
                    relative flex h-[112px] w-[112px]
                    items-center justify-center
                    rounded-[30px]
                    border border-teal-300/25
                    bg-gradient-to-br
                    from-teal-400/20
                    to-teal-700/10
                    shadow-[0_0_45px_rgba(45,212,191,0.12)]
                    backdrop-blur-md
                "
            >
                <FileCheck
                    size={64}
                    strokeWidth={1.4}
                    className="text-teal-200"
                />
            </div>

            {/* Decorative orbit points */}
            <span
                className="
                    absolute left-4 top-10
                    h-2 w-2 rounded-full
                    bg-teal-300
                "
            />

            <span
                className="
                    absolute bottom-5 right-8
                    h-2 w-2 rounded-full
                    bg-indigo-300
                "
            />

        </div>
    );
}


/* =========================================================
   REGISTRATION INTRODUCTION BANNER
   ========================================================= */

function RegistrationBanner() {
    return (
        <section
            className="
                relative isolate overflow-hidden
                rounded-[28px]
                bg-gradient-to-br
                from-[#0B172A]
                via-[#102A43]
                to-[#123D4D]
                p-6
                shadow-[0_12px_35px_rgba(15,23,42,0.15)]
                sm:p-9
            "
        >

            {/* Decorative grid background */}
            <div
                className="
                    pointer-events-none
                    absolute inset-0 -z-10
                    opacity-[0.045]
                "
                style={{
                    backgroundImage:
                        "linear-gradient(white 1px, transparent 1px), " +
                        "linear-gradient(90deg, white 1px, transparent 1px)",

                    backgroundSize: "36px 36px",
                }}
                aria-hidden="true"
            />

            {/* Decorative ambient lighting */}
            <div
                className="
                    pointer-events-none
                    absolute -right-24 -top-24 -z-10
                    h-96 w-96 rounded-full
                    bg-teal-400/15
                    blur-[100px]
                "
                aria-hidden="true"
            />

            <div
                className="
                    pointer-events-none
                    absolute -bottom-40 left-1/3 -z-10
                    h-80 w-80 rounded-full
                    bg-indigo-500/10
                    blur-[100px]
                "
                aria-hidden="true"
            />

            <div
                className="
                    relative flex items-center
                    justify-between gap-8
                "
            >

                <div className="min-w-0">

                    <div
                        className="
                            mb-5 inline-flex
                            items-center gap-2
                            rounded-full
                            border border-teal-300/20
                            bg-teal-400/10
                            px-3.5 py-1.5
                            text-[10px] font-semibold
                            tracking-[0.12em]
                            text-teal-200
                        "
                    >
                        <FileCheck
                            size={15}
                            aria-hidden="true"
                        />

                        INSURANCE POLICY REGISTRATION
                    </div>

                    <h2
                        className="
                            !text-white
                            text-[28px] font-bold
                            leading-tight
                            tracking-[-1px]
                            sm:text-[36px]
                        "
                    >
                        Secure your future
                    </h2>

                    <p
                        className="
                            mt-4 max-w-xl
                            text-sm leading-[1.8]
                            text-slate-300
                            sm:text-[15px]
                        "
                    >
                        Review your customer information
                        and selected insurance policy
                        before confirming registration.
                    </p>

                </div>

                <RegistrationIllustration />

            </div>

        </section>
    );
}


/* =========================================================
   REUSABLE PREMIUM SUMMARY CARD
   ========================================================= */

function PremiumMetric({
    icon: Icon,
    label,
    value,
    description,
    accent = "teal",
}) {
    const isIndigo = accent === "indigo";

    return (
        <div
            className={`
                min-w-0 rounded-[22px]
                border p-5 sm:p-6
                ${isIndigo
                    ? `
                        border-indigo-100
                        bg-gradient-to-br
                        from-indigo-50 to-white
                    `
                    : `
                        border-slate-200/80
                        bg-gradient-to-br
                        from-slate-50 to-white
                    `
                }
            `}
        >

            <div className="mb-5 flex items-center gap-3">

                <div
                    className={`
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-xl border bg-white
                        ${isIndigo
                            ? "border-indigo-100 text-indigo-600"
                            : "border-teal-100 text-teal-700"
                        }
                    `}
                >
                    <Icon
                        size={20}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <p
                    className="
                        text-sm font-medium
                        text-slate-500
                    "
                >
                    {label}
                </p>

            </div>

            <p
                className={`
                    numeric-value break-words
                    text-[28px] font-bold
                    leading-tight tracking-tight
                    ${isIndigo
                        ? "text-indigo-700"
                        : "text-[#14243B]"
                    }
                `}
            >
                {value}
            </p>

            {description && (
                <p className="mt-2 text-xs text-slate-500">
                    {description}
                </p>
            )}

        </div>
    );
}


/* =========================================================
   PRODUCT SELECTION EMPTY STATE
   ========================================================= */

function ProductSelection({ navigate }) {
    return (
        <div className="space-y-7 animate-soft-appear">

            <RegistrationBanner />

            <section className="surface-card">

                <div className="mx-auto max-w-xl py-6">

                    <EmptyState
                        icon={FileCheck}
                        title="Select an insurance product"
                        description="
                            Choose an available insurance product
                            from your dashboard or AI recommendations
                            to begin registration.
                        "
                    />

                    <div
                        className="
                            mt-6 flex flex-wrap
                            justify-center gap-3
                        "
                    >

                        <button
                            type="button"
                            className="
                                btn btn-primary
                                !min-h-[46px]
                            "
                            onClick={() =>
                                navigate("/dashboard")
                            }
                        >
                            <ShieldCheck
                                size={18}
                                aria-hidden="true"
                            />

                            View Available Products

                            <ArrowRight
                                size={17}
                                aria-hidden="true"
                            />
                        </button>

                        <button
                            type="button"
                            className="
                                btn btn-ai
                                !min-h-[46px]
                            "
                            onClick={() =>
                                navigate("/recommendations")
                            }
                        >
                            <Sparkles
                                size={18}
                                aria-hidden="true"
                            />

                            AI Recommendations
                        </button>

                    </div>

                </div>

            </section>

        </div>
    );
}


/* =========================================================
   SUCCESSFUL REGISTRATION CONFIRMATION
   ========================================================= */

function RegistrationSuccess({
    policy,
    navigate,
}) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.section
            initial={
                prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: prefersReducedMotion ? 0 : 0.4,
            }}
            className="
                surface-card mx-auto
                max-w-4xl
            "
        >

            {/* Successful registration introduction */}
            <div
                className="
                    relative isolate overflow-hidden
                    rounded-[24px]
                    border border-emerald-100
                    bg-gradient-to-br
                    from-emerald-50
                    via-white
                    to-teal-50
                    px-5 py-9
                    text-center
                    sm:py-12
                "
                role="status"
            >

                {/* Decorative success lighting */}
                <div
                    className="
                        pointer-events-none
                        absolute -right-20 -top-20 -z-10
                        h-64 w-64 rounded-full
                        bg-emerald-200/30
                        blur-3xl
                    "
                    aria-hidden="true"
                />

                <div
                    className="
                        relative mx-auto mb-6
                        flex h-28 w-28
                        items-center justify-center
                    "
                    aria-hidden="true"
                >

                    <div
                        className="
                            absolute inset-0
                            rounded-full
                            border border-emerald-200/70
                        "
                    />

                    <div
                        className="
                            absolute inset-2
                            rounded-full
                            border border-emerald-200
                        "
                    />

                    <motion.div
                        initial={
                            prefersReducedMotion
                                ? false
                                : { scale: 0.8 }
                        }
                        animate={{ scale: 1 }}
                        transition={{
                            duration: prefersReducedMotion
                                ? 0
                                : 0.45,
                        }}
                        className="
                            relative flex h-20 w-20
                            items-center justify-center
                            rounded-full
                            bg-gradient-to-br
                            from-emerald-500
                            to-teal-600
                            text-white
                            shadow-lg
                            shadow-emerald-200
                        "
                    >
                        <CheckCircle2
                            size={42}
                            strokeWidth={1.7}
                        />
                    </motion.div>

                </div>

                <h2
                    className="
                        text-[26px] font-bold
                        tracking-tight
                        text-[#14243B]
                        sm:text-[30px]
                    "
                >
                    Policy Registered Successfully
                </h2>

                <p
                    className="
                        mt-3 text-sm
                        leading-relaxed
                        text-slate-500
                    "
                >
                    Your insurance policy has been registered.
                </p>

            </div>


            {/* Confirmed policy information from the backend */}
            <div className="mt-8">

                <SectionHeading
                    icon={FileCheck}
                    title="Registered Policy Details"
                    description="
                        Confirmed policy information
                        returned by HealthDekho.
                    "
                />

                <div
                    className="
                        grid gap-5 rounded-[22px]
                        border border-slate-200/80
                        bg-slate-50/70
                        p-5 sm:grid-cols-2 sm:p-6
                    "
                >

                    <ReadOnlyField
                        label="Policy Identifier"
                        value={policy.policyNumber}
                    />

                    <ReadOnlyField
                        label="Policy Name"
                        value={policy.policyName}
                    />

                    <ReadOnlyField
                        label="Policy Start Date"
                        value={formatDate(policy.startDate)}
                    />

                    <ReadOnlyField
                        label="Policy Maturity Date"
                        value={formatDate(policy.maturityDate)}
                    />

                    <ReadOnlyField
                        label="Total Premium Payable"
                        value={formatCurrency(
                            policy.totalPremiumPayable
                        )}
                    />

                    <ReadOnlyField
                        label="Policy Status"
                        value={formatStatus(policy.status)}
                    />

                </div>

            </div>


            {/* Existing dashboard navigation */}
            <div
                className="
                    mt-8 flex justify-center
                    border-t border-slate-100
                    pt-6
                "
            >
                <button
                    type="button"
                    className="
                        btn btn-primary
                        !min-h-[48px]
                    "
                    onClick={() =>
                        navigate("/dashboard", {
                            replace: true,
                        })
                    }
                >
                    <ArrowLeft
                        size={18}
                        aria-hidden="true"
                    />

                    Back to Dashboard
                </button>
            </div>

        </motion.section>
    );
}


/* =========================================================
   INSURANCE POLICY REGISTRATION — FR3
   ========================================================= */

export default function Registration() {
    const navigate = useNavigate();

    const location = useLocation();

    const { profile, logout } = useAuth();

    const prefersReducedMotion = useReducedMotion();


    // Product selected from dashboard or AI recommendations.
    const product = location.state?.product;

    const recommendationItemId =
        location.state?.recommendationItemId ?? null;


    // Registration form and request state.
    const [startDate, setStartDate] = useState(getToday());

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [registeredPolicy, setRegisteredPolicy] =
        useState(null);


    // Calculate preview values using the selected product.
    const maturityDate =
        product && startDate
            ? calculateMaturityDate(
                startDate,
                product.termMonths
            )
            : "";


    const totalPremium =
        product
            ? calculateTotalPremium(product)
            : 0;


    // Submit the policy registration request.
    const handleRegistration = async (event) => {
        event.preventDefault();

        if (loading || registeredPolicy || !product) {
            return;
        }

        setError("");


        // Validate the selected policy start date.
        if (!startDate || startDate < getToday()) {
            setError(
                "Policy start date cannot be in the past."
            );

            return;
        }

        setLoading(true);

        try {

            // Send only fields required by the registration DTO.
            const request = {
                productId: product.id,
                startDate,
                recommendationItemId,
            };

            const response = await api.post(
                "/policies",
                request
            );

            setRegisteredPolicy(response.data);

            toast.success(
                "Insurance policy registered successfully."
            );

        } catch (requestError) {

            if (requestError.response?.status === 401) {
                logout();
                return;
            }

            setError(getErrorMessage(requestError));

        } finally {
            setLoading(false);
        }
    };


    // Handle direct navigation without a selected product.
    if (!product) {
        return (
            <ProductSelection
                navigate={navigate}
            />
        );
    }


    // Display successful registration confirmation.
    if (registeredPolicy) {
        return (
            <RegistrationSuccess
                policy={registeredPolicy}
                navigate={navigate}
            />
        );
    }


    return (
        <motion.div
            initial={
                prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: prefersReducedMotion ? 0 : 0.35,
            }}
            className="min-w-0 space-y-7"
        >

            {/* =============================================
                REGISTRATION INTRODUCTION
                ============================================= */}

            <RegistrationBanner />


            <form
                onSubmit={handleRegistration}
                className="space-y-7"
                aria-busy={loading}
            >

                {/* =========================================
                    CUSTOMER INFORMATION
                    ========================================= */}

                <section className="surface-card">

                    <SectionHeading
                        icon={UserRound}
                        title="Customer Information"
                        description="
                            Automatically populated from
                            your customer profile
                        "
                    />

                    <div
                        className="
                            grid gap-6
                            md:grid-cols-2
                        "
                    >

                        <ReadOnlyField
                            label="Customer Name"
                            value={profile?.fullName}
                        />

                        <ReadOnlyField
                            label="Date of Birth"
                            value={formatDate(
                                profile?.dateOfBirth
                            )}
                        />

                        <ReadOnlyField
                            label="Contact Information (Phone)"
                            value={profile?.phone}
                        />

                        <ReadOnlyField
                            label="Contact Information (Email)"
                            value={profile?.email}
                        />

                    </div>

                </section>


                {/* =========================================
                    SELECTED INSURANCE POLICY
                    ========================================= */}

                <section className="surface-card">

                    <SectionHeading
                        icon={ShieldCheck}
                        title="Insurance Policy Details"
                        description="
                            Automatically populated from
                            the selected insurance product
                        "
                    />

                    <div
                        className="
                            grid gap-6
                            md:grid-cols-2
                        "
                    >

                        <ReadOnlyField
                            label="Policy Type"
                            value={formatStatus(
                                product.policyType
                            )}
                        />

                        <ReadOnlyField
                            label="Policy Name"
                            value={product.policyName}
                        />

                        <ReadOnlyField
                            label="Policy Term"
                            value={`${product.termMonths} months`}
                        />

                        <ReadOnlyField
                            label="Premium Payment Frequency"
                            value={formatStatus(
                                product.premiumFrequency
                            )}
                        />

                    </div>

                </section>


                {/* =========================================
                    POLICY DATES
                    ========================================= */}

                <section className="surface-card">

                    <SectionHeading
                        icon={CalendarDays}
                        title="Policy Dates"
                        description="
                            Select the policy start date
                            to calculate the maturity date
                        "
                    />

                    <div
                        className="
                            grid gap-6
                            md:grid-cols-2
                        "
                    >

                        {/* Editable policy start date */}
                        <div className="form-group">

                            <label
                                htmlFor="startDate"
                                className="form-label"
                            >
                                Policy Start Date
                            </label>

                            <input
                                id="startDate"
                                type="date"
                                value={startDate}
                                min={getToday()}
                                onChange={(event) =>
                                    setStartDate(
                                        event.target.value
                                    )
                                }
                                disabled={loading}
                                className="
                                    form-control
                                    !min-h-[50px]
                                    !rounded-xl
                                "
                                required
                            />

                            <p className="form-hint">
                                Defaults to the current date.
                            </p>

                        </div>


                        {/* Automatically calculated maturity date */}
                        <ReadOnlyField
                            label="Policy Maturity Date"
                            value={formatDate(maturityDate)}
                        />

                    </div>

                </section>


                {/* =========================================
                    PREMIUM INFORMATION
                    ========================================= */}

                <section className="surface-card">

                    <SectionHeading
                        icon={Wallet}
                        title="Premium Summary"
                        description="
                            Premium and coverage details
                            of the selected policy
                        "
                    />


                    {/* Premium amount and insurance coverage */}
                    <div
                        className="
                            grid gap-5
                            md:grid-cols-2
                        "
                    >

                        <PremiumMetric
                            icon={Wallet}
                            label="Premium Amount"
                            value={formatCurrency(
                                product.premiumAmount
                            )}
                            description={formatStatus(
                                product.premiumFrequency
                            )}
                        />

                        <PremiumMetric
                            icon={ShieldCheck}
                            label="Sum Insured"
                            value={formatCurrency(
                                product.sumInsured
                            )}
                            accent="indigo"
                        />

                    </div>


                    {/* Calculated total premium payable */}
                    <div
                        className="
                            relative isolate mt-6
                            overflow-hidden
                            rounded-[24px]
                            bg-gradient-to-br
                            from-[#115E59]
                            via-[#0F766E]
                            to-[#0D9488]
                            p-6 sm:p-8
                            shadow-lg
                            shadow-teal-900/10
                        "
                    >

                        {/* Decorative financial summary pattern */}
                        <div
                            className="
                                pointer-events-none
                                absolute -right-16 -top-16 -z-10
                                h-64 w-64 rounded-full
                                border-[32px] border-white/5
                            "
                            aria-hidden="true"
                        />

                        <div
                            className="
                                pointer-events-none
                                absolute -bottom-24 -right-8 -z-10
                                h-56 w-56 rounded-full
                                border-[24px] border-white/5
                            "
                            aria-hidden="true"
                        />

                        <div
                            className="
                                relative flex items-center
                                justify-between gap-5
                            "
                        >

                            <div className="min-w-0">

                                <p
                                    className="
                                        text-sm font-medium
                                        text-teal-100
                                    "
                                >
                                    Total Premium Payable
                                </p>

                                <p
                                    className="
                                        numeric-value mt-3
                                        break-words
                                        text-[32px] font-bold
                                        leading-tight
                                        tracking-tight
                                        text-white
                                        sm:text-[38px]
                                    "
                                >
                                    {formatCurrency(totalPremium)}
                                </p>

                                <p
                                    className="
                                        mt-4 max-w-lg
                                        text-xs leading-relaxed
                                        text-teal-100/90
                                    "
                                >
                                    Calculated from the policy term,
                                    premium amount and payment frequency.
                                    Final values are validated by the server.
                                </p>

                            </div>

                            <div
                                className="
                                    hidden h-20 w-20 shrink-0
                                    items-center justify-center
                                    rounded-[24px]
                                    border border-white/20
                                    bg-white/10
                                    sm:flex
                                "
                                aria-hidden="true"
                            >
                                <Wallet
                                    size={40}
                                    strokeWidth={1.5}
                                    className="text-teal-100"
                                />
                            </div>

                        </div>

                    </div>

                </section>


                {/* =========================================
                    VALIDATION AND ERROR HANDLING
                    ========================================= */}

                {error && (
                    <div
                        className="alert alert-error"
                        role="alert"
                    >

                        <AlertCircle
                            size={21}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span>{error}</span>

                    </div>
                )}


                {/* =========================================
                    REGISTRATION ACTIONS
                    ========================================= */}

                <section className="surface-card">

                    <div
                        className="
                            flex flex-col gap-6
                            xl:flex-row
                            xl:items-center
                            xl:justify-between
                        "
                    >

                        <div className="flex items-start gap-4">

                            <div
                                className="
                                    flex h-12 w-12 shrink-0
                                    items-center justify-center
                                    rounded-[14px]
                                    border border-teal-100
                                    bg-teal-50
                                    text-teal-700
                                "
                            >
                                <FileCheck
                                    size={24}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                            </div>

                            <div className="min-w-0">

                                <h3
                                    className="
                                        text-base font-bold
                                        text-[#14243B]
                                    "
                                >
                                    Confirm Policy Registration
                                </h3>

                                <p
                                    className="
                                        mt-1.5 text-sm
                                        leading-relaxed
                                        text-slate-500
                                    "
                                >
                                    Review your policy information
                                    before submitting.
                                </p>

                            </div>

                        </div>


                        {/* Existing registration controls */}
                        <div
                            className="
                                flex flex-wrap
                                items-center gap-3
                            "
                        >

                            <button
                                type="button"
                                disabled={loading}
                                className="
                                    btn btn-secondary
                                    !min-h-[48px]
                                "
                                onClick={() =>
                                    navigate("/dashboard")
                                }
                            >
                                Cancel
                            </button>


                            <button
                                type="submit"
                                disabled={loading}
                                className="
                                    btn btn-primary
                                    !min-h-[48px]
                                "
                            >
                                {loading ? (
                                    <>
                                        <span
                                            className="spinner"
                                            aria-hidden="true"
                                        />

                                        Registering...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2
                                            size={19}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />

                                        Confirm Registration
                                    </>
                                )}
                            </button>

                        </div>

                    </div>

                </section>

            </form>

        </motion.div>
    );
}