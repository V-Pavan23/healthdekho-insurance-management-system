import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

import {
    Sparkles,
    ArrowRight,
    AlertCircle,
    ShieldCheck,
    ClipboardList,
} from "lucide-react";

import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
    formatCurrency,
    formatStatus,
    getToday,
} from "../utils/formatters";

import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";

// AI insurance recommendation interface - FR2
export default function Recommendations() {
    const navigate = useNavigate();

    const { profile, logout } = useAuth();

    // Insurance preferences specified in the assessment
    const [form, setForm] = useState({
        dateOfBirth: profile?.dateOfBirth || "",
        insuranceGoals: "",
        preferredTerm: "",
        preferredPolicyType: "",
    });

    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [hasGenerated, setHasGenerated] = useState(false);

    // Update the selected insurance preference
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Generate recommendations through the Spring AI backend
    const handleGenerate = async (event) => {
        event.preventDefault();

        if (loading) {
            return;
        }

        setError("");
        setRecommendations([]);
        setHasGenerated(false);
        setLoading(true);

        try {
            // Prepare the request according to the backend DTO
            const request = {
                dateOfBirth: form.dateOfBirth || null,

                insuranceGoals:
                    form.insuranceGoals.trim() || null,

                preferredTerm: form.preferredTerm
                    ? Number(form.preferredTerm)
                    : null,

                preferredPolicyType:
                    form.preferredPolicyType || null,
            };

            const response = await api.post(
                "/recommendations",
                request
            );

            setRecommendations(response.data);
            setHasGenerated(true);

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

    // Register a product recommended by the AI service
    const handleRegistration = (recommendation) => {
        navigate("/registration", {
            state: {
                product: recommendation.product,
                recommendationItemId: recommendation.itemId,
            },
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="min-w-0 space-y-7"
        >

            {/* =====================================
                AI RECOMMENDATION INTRODUCTION
                ===================================== */}

            <section
                className="
                    relative overflow-hidden
                    rounded-3xl bg-[#252454]
                    p-6 shadow-lg sm:p-9
                "
            >
                <div
                    className="
                        pointer-events-none absolute
                        -right-20 -top-20
                        h-80 w-80 rounded-full
                        bg-indigo-400/20 blur-3xl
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
                        <div
                            className="
                                mb-4 inline-flex items-center
                                gap-2 rounded-full
                                border border-indigo-300/20
                                bg-indigo-300/10
                                px-3 py-2 text-xs
                                font-semibold text-indigo-200
                            "
                        >
                            <Sparkles size={15} />

                            AI-POWERED INSURANCE ADVISOR
                        </div>

                        <h2
                            className="
                                text-2xl font-bold
                                tracking-tight sm:text-3xl
                            "
                            style={{ color: "#FFFFFF" }}
                        >
                            Personalized Insurance
                            Recommendations
                        </h2>

                        <p
                            className="
                                mt-3 max-w-2xl
                                text-sm leading-relaxed
                                text-indigo-100
                            "
                        >
                            Discover suitable insurance products
                            based on your insurance goals,
                            age and policy preferences.
                        </p>
                    </div>

                    <div
                        className="
                            hidden h-28 w-28 shrink-0
                            items-center justify-center
                            rounded-3xl
                            border border-indigo-300/20
                            bg-indigo-300/10 sm:flex
                        "
                        aria-hidden="true"
                    >
                        <Sparkles
                            size={64}
                            strokeWidth={1.3}
                            className="text-indigo-200"
                        />
                    </div>
                </div>
            </section>

            {/* =====================================
                INSURANCE PREFERENCE FORM
                ===================================== */}

            <section className="surface-card">
                <div className="mb-7 flex items-center gap-3">
                    <div
                        className="
                            flex h-11 w-11
                            items-center justify-center
                            rounded-xl bg-indigo-50
                        "
                    >
                        <ClipboardList
                            size={23}
                            className="text-indigo-600"
                        />
                    </div>

                    <div>
                        <h2 className="section-title">
                            Your Insurance Preferences
                        </h2>

                        <p className="section-description">
                            Provide your preferences to generate
                            personalized recommendations.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleGenerate}
                    className="space-y-6"
                >
                    <div
                        className="
                            grid gap-6
                            md:grid-cols-2
                        "
                    >

                        {/* Date of birth */}
                        <div className="form-group">
                            <label
                                htmlFor="dateOfBirth"
                                className="form-label"
                            >
                                Date of Birth
                            </label>

                            <input
                                id="dateOfBirth"
                                name="dateOfBirth"
                                type="date"
                                value={form.dateOfBirth}
                                max={getToday()}
                                onChange={handleChange}
                                disabled={loading}
                                className="form-control"
                            />

                            <p className="form-hint">
                                Used to determine age eligibility.
                            </p>
                        </div>

                        {/* Preferred policy term */}
                        <div className="form-group">
                            <label
                                htmlFor="preferredTerm"
                                className="form-label"
                            >
                                Preferred Policy Term (Months)
                            </label>

                            <input
                                id="preferredTerm"
                                name="preferredTerm"
                                type="number"
                                min="1"
                                step="1"
                                value={form.preferredTerm}
                                onChange={handleChange}
                                placeholder="Enter preferred term"
                                disabled={loading}
                                className="form-control"
                            />
                        </div>

                        {/* Insurance goals and preferences */}
                        <div className="form-group md:col-span-2">
                            <label
                                htmlFor="insuranceGoals"
                                className="form-label"
                            >
                                Insurance Goals and Preferences
                            </label>

                                <textarea
                                        id="insuranceGoals"
                                        name="insuranceGoals"
                                        value={form.insuranceGoals}
                                        onChange={handleChange}
                                        rows={4}
                                        maxLength={2000}
                                        disabled={loading}
                                        placeholder="Describe your insurance goals and preferences..."
                                        className="form-control resize-y"
                                    />

                            <p className="form-hint text-right">
                                {form.insuranceGoals.length}/2000
                            </p>
                        </div>

                        {/* Preferred insurance type */}
                        <div className="form-group md:col-span-2">
                            <label
                                htmlFor="preferredPolicyType"
                                className="form-label"
                            >
                                Insurance Type
                            </label>

                            <select
                                id="preferredPolicyType"
                                name="preferredPolicyType"
                                value={form.preferredPolicyType}
                                onChange={handleChange}
                                disabled={loading}
                                className="form-control"
                            >
                                <option value="">
                                    No specific preference
                                </option>

                                <option value="TERM">
                                    Term
                                </option>

                                <option value="HEALTH">
                                    Health
                                </option>

                                <option value="SAVINGS">
                                    Savings
                                </option>
                            </select>
                        </div>
                    </div>

                    {/* AI recommendation scope information */}
                    <div className="alert alert-info">
                        <ShieldCheck
                            size={20}
                            className="shrink-0"
                        />

                        <p className="text-sm">
                            Recommendations are restricted to
                            eligible insurance products available
                            in HealthDekho that you have not
                            already registered for.
                        </p>
                    </div>

                    {/* Generate recommendations */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-ai"
                    >
                        {loading ? (
                            <>
                                <span
                                    className="spinner"
                                    aria-hidden="true"
                                />

                                Generating Recommendations...
                            </>
                        ) : (
                            <>
                                <Sparkles size={19} />

                                Generate Recommendations
                            </>
                        )}
                    </button>
                </form>
            </section>

            {/* =====================================
                AI PROCESSING INDICATOR
                ===================================== */}

            {loading && (
                <section
                    className="surface-card"
                    role="status"
                    aria-live="polite"
                    aria-busy="true"
                >
                    <div
                        className="
                            flex flex-col items-center
                            justify-center gap-4
                            py-10 text-center
                        "
                    >
                        <motion.div
                            animate={{
                                scale: [1, 1.08, 1],
                            }}
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                            }}
                            className="
                                flex h-20 w-20
                                items-center justify-center
                                rounded-3xl bg-indigo-50
                            "
                        >
                            <Sparkles
                                size={38}
                                className="text-indigo-600"
                            />
                        </motion.div>

                        <h3 className="text-lg font-semibold">
                            Generating your recommendations
                        </h3>

                        <p className="max-w-md text-sm text-slate-500">
                            Please wait while the recommendation
                            service evaluates available insurance
                            products against your preferences.
                        </p>

                        <div className="w-full max-w-xs space-y-3">
                            <div className="skeleton h-3 w-full" />

                            <div className="skeleton h-3 w-4/5" />

                            <div className="skeleton h-3 w-3/5" />
                        </div>
                    </div>
                </section>
            )}

            {/* =====================================
                ERROR HANDLING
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
                GENERATED RECOMMENDATIONS
                ===================================== */}

            {hasGenerated && !loading && (
                <section className="surface-card">
                    <div className="mb-6 flex items-center gap-3">
                        <div
                            className="
                                flex h-11 w-11
                                items-center justify-center
                                rounded-xl bg-indigo-50
                            "
                        >
                            <Sparkles
                                size={23}
                                className="text-indigo-600"
                            />
                        </div>

                        <div>
                            <h2 className="section-title">
                                Recommended Insurance Products
                            </h2>

                            <p className="section-description">
                                Personalized recommendations
                                based on your insurance preferences
                            </p>
                        </div>
                    </div>

                    {recommendations.length === 0 ? (
                        <EmptyState
                            icon={Sparkles}
                            title="No suitable recommendations"
                            description="
                                No eligible insurance products
                                were recommended for your
                                current preferences.
                            "
                        />
                    ) : (
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th scope="col">
                                            Product Code
                                        </th>

                                        <th scope="col">
                                            Policy Name
                                        </th>

                                        <th scope="col">
                                            Policy Type
                                        </th>

                                        <th scope="col">
                                            Policy Term
                                        </th>

                                        <th scope="col">
                                            Sum Insured
                                        </th>

                                        <th scope="col">
                                            Premium Frequency
                                        </th>

                                        <th scope="col">
                                            Premium Amount
                                        </th>

                                        <th scope="col">
                                            Recommendation Reason
                                        </th>

                                        <th scope="col">
                                            Suitability
                                        </th>

                                        <th scope="col">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recommendations.map(
                                        (recommendation) => {
                                            const product =
                                                recommendation.product;

                                            return (
                                                <tr
                                                    key={
                                                        recommendation.itemId
                                                    }
                                                >
                                                    <td className="whitespace-nowrap font-medium text-indigo-600">
                                                        {product.productCode}
                                                    </td>

                                                    <td className="min-w-[190px] font-semibold">
                                                        {product.policyName}
                                                    </td>

                                                    <td>
                                                        {formatStatus(
                                                            product.policyType
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap">
                                                        {product.termMonths} months
                                                    </td>

                                                    <td className="numeric-value whitespace-nowrap font-semibold">
                                                        {formatCurrency(
                                                            product.sumInsured
                                                        )}
                                                    </td>

                                                    <td>
                                                        {formatStatus(
                                                            product.premiumFrequency
                                                        )}
                                                    </td>

                                                    <td className="numeric-value whitespace-nowrap">
                                                        {formatCurrency(
                                                            product.premiumAmount
                                                        )}
                                                    </td>

                                                    <td className="min-w-[280px]">
                                                        <div
                                                            className="
                                                                rounded-xl
                                                                bg-indigo-50
                                                                p-3 text-sm
                                                                leading-relaxed
                                                                text-indigo-900
                                                            "
                                                        >
                                                            {
                                                                recommendation
                                                                    .recommendationReason
                                                            }
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <StatusBadge
                                                            status={
                                                                recommendation
                                                                    .suitability
                                                            }
                                                        />
                                                    </td>

                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="btn btn-primary"
                                                            onClick={() =>
                                                                handleRegistration(
                                                                    recommendation
                                                                )
                                                            }
                                                        >
                                                            Register

                                                            <ArrowRight
                                                                size={16}
                                                            />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        }
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}
        </motion.div>
    );
}