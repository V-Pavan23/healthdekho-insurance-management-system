import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    motion,
    useReducedMotion,
} from "motion/react";

import {
    Sparkles,
    ArrowRight,
    AlertCircle,
    ShieldCheck,
    ClipboardList,
    CalendarDays,
    Clock3,
    Target,
    Layers,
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


/* =========================================================
   REUSABLE AI SECTION HEADING
   ========================================================= */

function AiSectionHeading({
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
                    border border-indigo-100
                    bg-indigo-50
                    text-indigo-600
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
   DECORATIVE AI ILLUSTRATION
   ========================================================= */

function AiIllustration() {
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

            {/* Ambient AI lighting */}
            <div
                className="
                    absolute h-40 w-40
                    rounded-full
                    bg-indigo-400/25
                    blur-3xl
                "
            />

            {/* Decorative outer orbit */}
            <div
                className="
                    absolute h-[176px] w-[176px]
                    rounded-full
                    border border-indigo-200/15
                "
            />

            {/* Decorative middle orbit */}
            <div
                className="
                    absolute h-[148px] w-[148px]
                    rounded-full
                    border border-dashed
                    border-indigo-200/30
                "
            />

            {/* Main AI symbol */}
            <div
                className="
                    relative flex h-[112px] w-[112px]
                    items-center justify-center
                    rounded-[30px]
                    border border-indigo-200/25
                    bg-gradient-to-br
                    from-indigo-300/25
                    to-violet-500/10
                    shadow-[0_0_50px_rgba(165,180,252,0.15)]
                    backdrop-blur-md
                "
            >
                <Sparkles
                    size={66}
                    strokeWidth={1.4}
                    className="text-indigo-100"
                />
            </div>

            {/* Decorative orbit points */}
            <span
                className="
                    absolute left-5 top-8
                    h-2 w-2 rounded-full
                    bg-indigo-200
                    shadow-[0_0_12px_rgba(199,210,254,0.7)]
                "
            />

            <span
                className="
                    absolute bottom-6 right-7
                    h-2.5 w-2.5 rounded-full
                    bg-violet-300
                "
            />

            <span
                className="
                    absolute right-3 top-14
                    h-1.5 w-1.5 rounded-full
                    bg-teal-300
                "
            />

        </div>
    );
}


/* =========================================================
   REUSABLE INSURANCE PREFERENCE LABEL
   ========================================================= */

function PreferenceLabel({
    htmlFor,
    icon: Icon,
    children,
}) {
    return (
        <label
            htmlFor={htmlFor}
            className="
                form-label flex
                items-center gap-2.5
            "
        >
            <span
                className="
                    flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-lg
                    border border-indigo-100
                    bg-indigo-50
                    text-indigo-600
                "
            >
                <Icon
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            </span>

            {children}

        </label>
    );
}


/* =========================================================
   AI PROCESSING INDICATOR
   ========================================================= */

function AiProcessingIndicator() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <section
            className="surface-card"
            role="status"
            aria-live="polite"
            aria-busy="true"
        >
            <div
                className="
                    flex flex-col items-center
                    justify-center gap-5
                    px-4 py-10 text-center
                "
            >

                {/* Animated AI symbol */}
                <div
                    className="
                        relative flex h-28 w-28
                        items-center justify-center
                    "
                    aria-hidden="true"
                >

                    <div
                        className="
                            absolute inset-0
                            rounded-full
                            border border-indigo-100
                        "
                    />

                    <div
                        className="
                            absolute inset-2
                            rounded-full
                            border border-dashed
                            border-indigo-200
                        "
                    />

                    <motion.div
                        animate={
                            prefersReducedMotion
                                ? { scale: 1 }
                                : { scale: [1, 1.08, 1] }
                        }
                        transition={{
                            duration: 1.5,
                            repeat: prefersReducedMotion
                                ? 0
                                : Infinity,
                        }}
                        className="
                            relative flex h-20 w-20
                            items-center justify-center
                            rounded-[24px]
                            border border-indigo-100
                            bg-gradient-to-br
                            from-indigo-50
                            to-violet-100
                            text-indigo-600
                            shadow-lg
                            shadow-indigo-100/70
                        "
                    >
                        <Sparkles
                            size={38}
                            strokeWidth={1.6}
                        />
                    </motion.div>

                </div>


                {/* Processing information */}
                <div>

                    <h3
                        className="
                            text-xl font-bold
                            tracking-tight
                            text-[#14243B]
                        "
                    >
                        Generating your recommendations
                    </h3>

                    <p
                        className="
                            mx-auto mt-3 max-w-md
                            text-sm leading-relaxed
                            text-slate-500
                        "
                    >
                        Please wait while the recommendation
                        service evaluates available insurance
                        products against your preferences.
                    </p>

                </div>


                {/* Loading skeletons */}
                <div
                    className="w-full max-w-xs space-y-3"
                    aria-hidden="true"
                >
                    <div className="skeleton h-3 w-full" />

                    <div className="skeleton h-3 w-4/5" />

                    <div className="skeleton h-3 w-3/5" />
                </div>

            </div>
        </section>
    );
}


/* =========================================================
   RECOMMENDED INSURANCE PRODUCT CARD
   ========================================================= */

function RecommendationCard({
    recommendation,
    onRegister,
}) {
    const product = recommendation.product;

    return (
        <article
            className="
                group relative flex min-w-0
                flex-col overflow-hidden
                rounded-[22px]
                border border-indigo-100
                bg-white shadow-sm
                transition-all duration-300
                hover:-translate-y-1
                hover:border-indigo-200
                hover:shadow-xl
                hover:shadow-indigo-100/50
                motion-reduce:transform-none
                motion-reduce:transition-none
            "
        >

            {/* Decorative AI accent */}
            <div
                className="
                    h-1.5 w-full
                    bg-gradient-to-r
                    from-indigo-500
                    via-violet-500
                    to-teal-400
                "
                aria-hidden="true"
            />

            <div className="flex flex-1 flex-col p-5 sm:p-6">

                {/* Product identity */}
                <div className="mb-5 flex items-start gap-3">

                    <div
                        className="
                            flex h-12 w-12 shrink-0
                            items-center justify-center
                            rounded-[14px]
                            border border-indigo-100
                            bg-indigo-50
                            text-indigo-600
                        "
                    >
                        <ShieldCheck
                            size={25}
                            strokeWidth={1.7}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="min-w-0 flex-1">

                        <p
                            className="
                                mb-1 break-words
                                text-[11px]
                                font-semibold
                                tracking-wide
                                text-indigo-600
                            "
                        >
                            {product.productCode}
                        </p>

                        <h3
                            className="
                                text-lg font-bold
                                leading-snug
                                tracking-tight
                                text-[#14243B]
                            "
                        >
                            {product.policyName}
                        </h3>

                    </div>

                </div>


                {/* Existing AI suitability result */}
                <div
                    className="
                        mb-5 flex flex-wrap
                        items-center justify-between
                        gap-2 rounded-xl
                        border border-slate-100
                        bg-slate-50 px-4 py-3
                    "
                >
                    <span
                        className="
                            text-xs font-medium
                            text-slate-500
                        "
                    >
                        Suitability
                    </span>

                    <StatusBadge
                        status={recommendation.suitability}
                    />
                </div>


                {/* Sum insured */}
                <div
                    className="
                        mb-5 rounded-2xl
                        border border-indigo-100
                        bg-gradient-to-br
                        from-indigo-50 to-white
                        p-4
                    "
                >
                    <p
                        className="
                            mb-1 text-xs
                            font-medium
                            text-slate-500
                        "
                    >
                        Sum Insured
                    </p>

                    <p
                        className="
                            numeric-value
                            break-words
                            text-2xl font-bold
                            tracking-tight
                            text-indigo-700
                        "
                    >
                        {formatCurrency(product.sumInsured)}
                    </p>
                </div>


                {/* Existing insurance product information */}
                <dl className="mb-6 grid grid-cols-2 gap-4">

                    <div>

                        <dt className="text-xs text-slate-500">
                            Policy Type
                        </dt>

                        <dd
                            className="
                                mt-1.5 font-semibold
                                text-slate-800
                            "
                        >
                            {formatStatus(product.policyType)}
                        </dd>

                    </div>

                    <div>

                        <dt className="text-xs text-slate-500">
                            Policy Term
                        </dt>

                        <dd
                            className="
                                mt-1.5 font-semibold
                                text-slate-800
                            "
                        >
                            {product.termMonths} months
                        </dd>

                    </div>

                    <div>

                        <dt className="text-xs text-slate-500">
                            Premium Frequency
                        </dt>

                        <dd
                            className="
                                mt-1.5 font-semibold
                                text-slate-800
                            "
                        >
                            {formatStatus(
                                product.premiumFrequency
                            )}
                        </dd>

                    </div>

                    <div>

                        <dt className="text-xs text-slate-500">
                            Premium Amount
                        </dt>

                        <dd
                            className="
                                numeric-value mt-1.5
                                break-words font-bold
                                text-teal-700
                            "
                        >
                            {formatCurrency(
                                product.premiumAmount
                            )}
                        </dd>

                    </div>

                </dl>


                {/* AI-generated recommendation explanation */}
                <div
                    className="
                        mb-6 rounded-2xl
                        border border-indigo-100
                        bg-gradient-to-br
                        from-indigo-50
                        to-violet-50/50
                        p-4
                    "
                >

                    <div
                        className="
                            mb-3 flex items-center
                            gap-2.5 text-indigo-700
                        "
                    >
                        <Sparkles
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        <h4
                            className="
                                !text-indigo-800
                                text-sm font-semibold
                            "
                        >
                            Recommendation Reason
                        </h4>

                    </div>

                    <p
                        className="
                            whitespace-pre-wrap
                            break-words
                            text-sm leading-[1.85]
                            text-indigo-900
                        "
                    >
                        {recommendation.recommendationReason}
                    </p>

                </div>


                {/* Existing recommendation registration action */}
                <div
                    className="
                        mt-auto border-t
                        border-slate-100 pt-5
                    "
                >
                    <button
                        type="button"
                        className="
                            btn btn-primary
                            btn-full !min-h-[46px]
                        "
                        onClick={() =>
                            onRegister(recommendation)
                        }
                    >
                        Register

                        <ArrowRight
                            size={17}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </button>
                </div>

            </div>

        </article>
    );
}


/* =========================================================
   AI INSURANCE RECOMMENDATIONS — FR2
   ========================================================= */

export default function Recommendations() {
    const navigate = useNavigate();

    const { profile, logout } = useAuth();

    const prefersReducedMotion = useReducedMotion();


    // Existing insurance preferences specified in the assessment.
    const [form, setForm] = useState({
        dateOfBirth: profile?.dateOfBirth || "",
        insuranceGoals: "",
        preferredTerm: "",
        preferredPolicyType: "",
    });


    // Recommendation request and response state.
    const [recommendations, setRecommendations] = useState([]);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [hasGenerated, setHasGenerated] = useState(false);


    // Update the selected insurance preference.
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };


    // Generate recommendations through the Spring AI backend.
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

            // Prepare the request according to the backend DTO.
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


    // Register a product recommended by the AI service.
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
                AI RECOMMENDATION INTRODUCTION
                ============================================= */}

            <section
                className="
                    relative isolate overflow-hidden
                    rounded-[28px]
                    bg-gradient-to-br
                    from-[#171A3D]
                    via-[#29265C]
                    to-[#40347D]
                    p-6
                    shadow-[0_12px_35px_rgba(49,46,129,0.18)]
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

                {/* Decorative indigo lighting */}
                <div
                    className="
                        pointer-events-none
                        absolute -right-24 -top-24 -z-10
                        h-96 w-96 rounded-full
                        bg-indigo-400/20
                        blur-[100px]
                    "
                    aria-hidden="true"
                />

                {/* Decorative violet lighting */}
                <div
                    className="
                        pointer-events-none
                        absolute -bottom-40 left-1/3 -z-10
                        h-80 w-80 rounded-full
                        bg-violet-500/15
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

                    {/* AI introduction content */}
                    <div className="min-w-0">

                        <div
                            className="
                                mb-5 inline-flex
                                items-center gap-2
                                rounded-full
                                border border-indigo-200/20
                                bg-indigo-300/10
                                px-3.5 py-1.5
                                text-[10px] font-semibold
                                tracking-[0.12em]
                                text-indigo-200
                            "
                        >
                            <Sparkles
                                size={15}
                                aria-hidden="true"
                            />

                            AI-POWERED INSURANCE ADVISOR
                        </div>

                        <h2
                            className="
                                !text-white
                                max-w-2xl
                                text-[28px] font-bold
                                leading-tight
                                tracking-[-1px]
                                sm:text-[36px]
                            "
                        >
                            Personalized Insurance
                            Recommendations
                        </h2>

                        <p
                            className="
                                mt-4 max-w-xl
                                text-sm leading-[1.8]
                                text-indigo-100/90
                                sm:text-[15px]
                            "
                        >
                            Discover suitable insurance products
                            based on your insurance goals,
                            age and policy preferences.
                        </p>

                    </div>

                    <AiIllustration />

                </div>

            </section>


            {/* =============================================
                INSURANCE PREFERENCE FORM
                ============================================= */}

            <section className="surface-card">

                <AiSectionHeading
                    icon={ClipboardList}
                    title="Your Insurance Preferences"
                    description="
                        Provide your preferences to generate
                        personalized recommendations.
                    "
                />

                <form
                    onSubmit={handleGenerate}
                    className="space-y-7"
                    aria-busy={loading}
                >

                    <div className="grid gap-6 md:grid-cols-2">

                        {/* Date of birth */}
                        <div className="form-group">

                            <PreferenceLabel
                                htmlFor="dateOfBirth"
                                icon={CalendarDays}
                            >
                                Date of Birth
                            </PreferenceLabel>

                            <input
                                id="dateOfBirth"
                                name="dateOfBirth"
                                type="date"
                                value={form.dateOfBirth}
                                max={getToday()}
                                onChange={handleChange}
                                disabled={loading}
                                className="
                                    form-control
                                    !min-h-[50px]
                                "
                            />

                            <p className="form-hint">
                                Used to determine age eligibility.
                            </p>

                        </div>


                        {/* Preferred policy term */}
                        <div className="form-group">

                            <PreferenceLabel
                                htmlFor="preferredTerm"
                                icon={Clock3}
                            >
                                Preferred Policy Term (Months)
                            </PreferenceLabel>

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
                                className="
                                    form-control
                                    !min-h-[50px]
                                "
                            />

                        </div>


                        {/* Insurance goals and preferences */}
                        <div className="form-group md:col-span-2">

                            <PreferenceLabel
                                htmlFor="insuranceGoals"
                                icon={Target}
                            >
                                Insurance Goals and Preferences
                            </PreferenceLabel>

                            <textarea
                                id="insuranceGoals"
                                name="insuranceGoals"
                                value={form.insuranceGoals}
                                onChange={handleChange}
                                rows={4}
                                maxLength={2000}
                                disabled={loading}
                                placeholder="
                                    Describe your insurance goals and preferences...
                                "
                                className="
                                    form-control resize-y
                                    !min-h-[130px]
                                "
                            />

                            {/* Existing character counter */}
                            <div className="flex justify-end">

                                <span
                                    className="
                                        rounded-md
                                        bg-slate-100
                                        px-2.5 py-1
                                        text-[11px]
                                        font-medium
                                        tabular-nums
                                        text-slate-500
                                    "
                                >
                                    {form.insuranceGoals.length}/2000
                                </span>

                            </div>

                        </div>


                        {/* Preferred insurance type */}
                        <div className="form-group md:col-span-2">

                            <PreferenceLabel
                                htmlFor="preferredPolicyType"
                                icon={Layers}
                            >
                                Insurance Type
                            </PreferenceLabel>

                            <select
                                id="preferredPolicyType"
                                name="preferredPolicyType"
                                value={form.preferredPolicyType}
                                onChange={handleChange}
                                disabled={loading}
                                className="
                                    form-control
                                    !min-h-[50px]
                                "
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


                    {/* Existing AI recommendation scope information */}
                    <div
                        className="
                            flex items-start gap-3.5
                            rounded-2xl
                            border border-indigo-100
                            bg-gradient-to-r
                            from-indigo-50 to-white
                            p-4 sm:p-5
                        "
                    >

                        <div
                            className="
                                flex h-10 w-10 shrink-0
                                items-center justify-center
                                rounded-xl
                                border border-indigo-100
                                bg-white
                                text-indigo-600
                            "
                        >
                            <ShieldCheck
                                size={21}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </div>

                        <div className="min-w-0">

                            <p
                                className="
                                    mb-1 text-sm
                                    font-semibold
                                    text-indigo-900
                                "
                            >
                                Recommendation Eligibility
                            </p>

                            <p
                                className="
                                    text-sm leading-relaxed
                                    text-indigo-800/80
                                "
                            >
                                Recommendations are restricted to
                                eligible insurance products available
                                in HealthDekho that you have not
                                already registered for.
                            </p>

                        </div>

                    </div>


                    {/* Generate recommendations action */}
                    <div
                        className="
                            flex flex-wrap items-center
                            gap-4 border-t
                            border-slate-100 pt-6
                        "
                    >
                        <button
                            type="submit"
                            disabled={loading}
                            className="
                                group btn btn-ai
                                w-full !min-h-[50px]
                                sm:w-auto
                            "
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
                                    <Sparkles
                                        size={19}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                    Generate Recommendations

                                    <ArrowRight
                                        size={17}
                                        className="
                                            transition-transform
                                            group-hover:translate-x-1
                                            motion-reduce:transition-none
                                        "
                                        aria-hidden="true"
                                    />
                                </>
                            )}
                        </button>

                    </div>

                </form>

            </section>


            {/* =============================================
                AI PROCESSING INDICATOR
                ============================================= */}

            {loading && <AiProcessingIndicator />}


            {/* =============================================
                ERROR HANDLING
                ============================================= */}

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


            {/* =============================================
                GENERATED AI RECOMMENDATIONS
                ============================================= */}

            {hasGenerated && !loading && (
                <section
                    className="
                        surface-card
                        animate-soft-appear
                    "
                    aria-live="polite"
                >

                    <AiSectionHeading
                        icon={Sparkles}
                        title="Recommended Insurance Products"
                        description="
                            Personalized recommendations
                            based on your insurance preferences
                        "
                    />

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
                        <div
                            className="
                                grid gap-5
                                md:grid-cols-2
                                2xl:grid-cols-3
                            "
                        >
                            {recommendations.map((recommendation) => (
                                <RecommendationCard
                                    key={recommendation.itemId}
                                    recommendation={recommendation}
                                    onRegister={handleRegistration}
                                />
                            ))}
                        </div>
                    )}

                </section>
            )}

        </motion.div>
    );
}