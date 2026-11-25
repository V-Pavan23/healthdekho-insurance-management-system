import { useState } from "react";

import {
    useLocation,
    useNavigate,
} from "react-router-dom";

import { motion } from "motion/react";
import { toast } from "sonner";

import {
    UserRound,
    ShieldCheck,
    CalendarDays,
    Wallet,
    FileCheck,
    CheckCircle2,
    ArrowLeft,
    AlertCircle,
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

// Reusable read-only registration field
function ReadOnlyField({ label, value }) {
    return (
        <label className="form-group">
            <span className="form-label">
                {label}
            </span>

            <input
                type="text"
                value={value ?? ""}
                className="form-control"
                readOnly
            />
        </label>
    );
}

// Reusable registration section heading
function SectionHeading({ icon: Icon, title, description }) {
    return (
        <div className="mb-6 flex items-center gap-3">
            <div
                className="
                    flex h-11 w-11
                    shrink-0 items-center justify-center
                    rounded-xl bg-teal-50
                "
            >
                <Icon
                    size={23}
                    className="text-teal-700"
                />
            </div>

            <div>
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

// Insurance policy registration interface - FR3
export default function Registration() {
    const navigate = useNavigate();
    const location = useLocation();

    const { profile, logout } = useAuth();

    // Product selected from dashboard or AI recommendations
    const product = location.state?.product;

    const recommendationItemId =
        location.state?.recommendationItemId ?? null;

    const [startDate, setStartDate] = useState(getToday());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [registeredPolicy, setRegisteredPolicy] = useState(null);

    // Calculate preview values using the selected product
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

    // Submit the policy registration request
    const handleRegistration = async (event) => {
        event.preventDefault();

        if (loading || registeredPolicy || !product) {
            return;
        }

        setError("");

        if (!startDate || startDate < getToday()) {
            setError(
                "Policy start date cannot be in the past."
            );

            return;
        }

        setLoading(true);

        try {
            // Send only fields required by the registration DTO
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

    // Handle direct navigation without a selected product
    if (!product) {
        return (
            <section className="surface-card">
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
                        mt-5 flex flex-wrap
                        justify-center gap-3
                    "
                >
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                            navigate("/dashboard")
                        }
                    >
                        View Available Products
                    </button>

                    <button
                        type="button"
                        className="btn btn-ai"
                        onClick={() =>
                            navigate("/recommendations")
                        }
                    >
                        AI Recommendations
                    </button>
                </div>
            </section>
        );
    }

    // Display successful registration confirmation
    if (registeredPolicy) {
        return (
            <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="surface-card mx-auto max-w-3xl"
            >
                <div className="py-8 text-center">
                    <div
                        className="
                            mx-auto mb-6 flex h-20 w-20
                            items-center justify-center
                            rounded-full bg-emerald-50
                        "
                    >
                        <CheckCircle2
                            size={42}
                            className="text-emerald-600"
                        />
                    </div>

                    <h2 className="text-2xl font-bold">
                        Policy Registered Successfully
                    </h2>

                    <p className="mt-3 text-slate-500">
                        Your insurance policy has been registered.
                    </p>
                </div>

                {/* Confirmed values returned by the backend */}
                <div
                    className="
                        grid gap-5 rounded-2xl
                        border border-slate-200
                        bg-slate-50 p-6
                        sm:grid-cols-2
                    "
                >
                    <ReadOnlyField
                        label="Policy Identifier"
                        value={registeredPolicy.policyNumber}
                    />

                    <ReadOnlyField
                        label="Policy Name"
                        value={registeredPolicy.policyName}
                    />

                    <ReadOnlyField
                        label="Policy Start Date"
                        value={formatDate(
                            registeredPolicy.startDate
                        )}
                    />

                    <ReadOnlyField
                        label="Policy Maturity Date"
                        value={formatDate(
                            registeredPolicy.maturityDate
                        )}
                    />

                    <ReadOnlyField
                        label="Total Premium Payable"
                        value={formatCurrency(
                            registeredPolicy.totalPremiumPayable
                        )}
                    />

                    <ReadOnlyField
                        label="Policy Status"
                        value={formatStatus(
                            registeredPolicy.status
                        )}
                    />
                </div>

                <div className="mt-7 flex justify-center">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                            navigate("/dashboard", {
                                replace: true,
                            })
                        }
                    >
                        <ArrowLeft size={18} />

                        Back to Dashboard
                    </button>
                </div>
            </motion.section>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="min-w-0 space-y-7"
        >

            {/* =====================================
                REGISTRATION INTRODUCTION
                ===================================== */}

            <section
                className="
                    relative overflow-hidden
                    rounded-3xl bg-[#0B213B]
                    p-6 shadow-lg sm:p-9
                "
            >
                <div
                    className="
                        pointer-events-none absolute
                        -right-20 -top-20
                        h-80 w-80 rounded-full
                        bg-teal-400/10 blur-3xl
                    "
                    aria-hidden="true"
                />

                <div
                    className="
                        relative z-10 flex
                        items-center justify-between
                        gap-6
                    "
                >
                    <div>
                        <p
                            className="
                                mb-3 text-xs font-semibold
                                tracking-widest text-teal-300
                            "
                        >
                            INSURANCE POLICY REGISTRATION
                        </p>

                        <h2
                            className="
                                text-2xl font-bold
                                tracking-tight sm:text-3xl
                            "
                            style={{ color: "#FFFFFF" }}
                        >
                            Secure your future
                        </h2>

                        <p
                            className="
                                mt-3 max-w-xl
                                text-sm leading-relaxed
                                text-slate-300
                            "
                        >
                            Review your customer information
                            and selected insurance policy
                            before confirming registration.
                        </p>
                    </div>

                    <div
                        className="
                            hidden h-28 w-28 shrink-0
                            items-center justify-center
                            rounded-3xl
                            border border-teal-400/20
                            bg-teal-400/10 sm:flex
                        "
                        aria-hidden="true"
                    >
                        <FileCheck
                            size={60}
                            strokeWidth={1.3}
                            className="text-teal-300"
                        />
                    </div>
                </div>
            </section>

            <form
                onSubmit={handleRegistration}
                className="space-y-7"
            >

                {/* =====================================
                    CUSTOMER INFORMATION
                    ===================================== */}

                <section className="surface-card">
                    <SectionHeading
                        icon={UserRound}
                        title="Customer Information"
                        description="
                            Automatically populated from
                            your customer profile
                        "
                    />

                    <div className="grid gap-6 md:grid-cols-2">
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

                {/* =====================================
                    SELECTED INSURANCE POLICY
                    ===================================== */}

                <section className="surface-card">
                    <SectionHeading
                        icon={ShieldCheck}
                        title="Insurance Policy Details"
                        description="
                            Automatically populated from
                            the selected insurance product
                        "
                    />

                    <div className="grid gap-6 md:grid-cols-2">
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

                {/* =====================================
                    POLICY DATES
                    ===================================== */}

                <section className="surface-card">
                    <SectionHeading
                        icon={CalendarDays}
                        title="Policy Dates"
                        description="
                            Select the policy start date
                            to calculate the maturity date
                        "
                    />

                    <div className="grid gap-6 md:grid-cols-2">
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
                                className="form-control"
                                required
                            />

                            <p className="form-hint">
                                Defaults to the current date.
                            </p>
                        </div>

                        <ReadOnlyField
                            label="Policy Maturity Date"
                            value={formatDate(maturityDate)}
                        />
                    </div>
                </section>

                {/* =====================================
                    PREMIUM INFORMATION
                    ===================================== */}

                <section className="surface-card">
                    <SectionHeading
                        icon={Wallet}
                        title="Premium Summary"
                        description="
                            Premium and coverage details
                            of the selected policy
                        "
                    />

                    <div className="grid gap-5 md:grid-cols-2">
                        <div
                            className="
                                rounded-2xl border
                                border-slate-200
                                bg-slate-50 p-5
                            "
                        >
                            <p className="text-sm text-slate-500">
                                Premium Amount
                            </p>

                            <p
                                className="
                                    numeric-value mt-3
                                    text-2xl font-bold
                                    text-slate-800
                                "
                            >
                                {formatCurrency(
                                    product.premiumAmount
                                )}
                            </p>

                            <p className="mt-2 text-xs text-slate-500">
                                {formatStatus(
                                    product.premiumFrequency
                                )}
                            </p>
                        </div>

                        <div
                            className="
                                rounded-2xl border
                                border-slate-200
                                bg-slate-50 p-5
                            "
                        >
                            <p className="text-sm text-slate-500">
                                Sum Insured
                            </p>

                            <p
                                className="
                                    numeric-value mt-3
                                    text-2xl font-bold
                                    text-slate-800
                                "
                            >
                                {formatCurrency(
                                    product.sumInsured
                                )}
                            </p>
                        </div>
                    </div>

                    {/* Calculated total premium */}
                    <div
                        className="
                            mt-6 rounded-2xl
                            border border-teal-100
                            bg-teal-50 p-6
                        "
                    >
                        <p
                            className="
                                text-sm font-medium
                                text-teal-800
                            "
                        >
                            Total Premium Payable
                        </p>

                        <p
                            className="
                                numeric-value mt-2
                                text-3xl font-bold
                                text-teal-700
                            "
                        >
                            {formatCurrency(totalPremium)}
                        </p>

                        <p className="mt-3 text-xs text-teal-700">
                            Calculated from the policy term,
                            premium amount and payment frequency.
                            Final values are validated by the server.
                        </p>
                    </div>
                </section>

                {/* =====================================
                    VALIDATION AND ERROR HANDLING
                    ===================================== */}

                {error && (
                    <div
                        className="alert alert-error"
                        role="alert"
                    >
                        <AlertCircle
                            size={20}
                            className="shrink-0"
                        />

                        <span>{error}</span>
                    </div>
                )}

                {/* =====================================
                    REGISTRATION ACTIONS
                    ===================================== */}

                <section className="surface-card">
                    <div
                        className="
                            flex flex-col gap-5
                            sm:flex-row
                            sm:items-center
                            sm:justify-between
                        "
                    >
                        <div>
                            <h3 className="font-semibold">
                                Confirm Policy Registration
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Review your policy information
                                before submitting.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                disabled={loading}
                                className="btn btn-secondary"
                                onClick={() =>
                                    navigate("/dashboard")
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-primary"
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
                                        <CheckCircle2 size={19} />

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