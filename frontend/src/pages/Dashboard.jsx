import {
    useEffect,
    useState,
    useCallback,
} from "react";

import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

import {
    ShieldCheck,
    UserRound,
    FilePlus,
    Sparkles,
    ArrowRight,
    AlertCircle,
    RefreshCw,
    CalendarDays,
    Phone,
    Mail,
} from "lucide-react";

import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
    formatCurrency,
    formatDate,
    formatStatus,
} from "../utils/formatters";

import StatusBadge from "../components/StatusBadge";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";


/* =========================================================
   REUSABLE DASHBOARD SECTION HEADING
   ========================================================= */

function SectionHeading({
    icon: Icon,
    title,
    description,
    accent = "teal",
}) {
    const isIndigo = accent === "indigo";

    return (
        <div className="mb-7 flex items-center gap-4">

            <div
                className={`
                    flex h-12 w-12 shrink-0
                    items-center justify-center
                    rounded-[14px] border
                    ${isIndigo
                        ? `
                            border-indigo-100
                            bg-indigo-50
                            text-indigo-600
                        `
                        : `
                            border-teal-100
                            bg-teal-50
                            text-teal-700
                        `
                    }
                `}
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
   DECORATIVE DASHBOARD INSURANCE SYMBOL
   ========================================================= */

function InsuranceSymbol() {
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

            {/* Ambient lighting */}
            <div
                className="
                    absolute h-36 w-36
                    rounded-full
                    bg-teal-400/20 blur-3xl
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

            {/* Decorative middle orbit */}
            <div
                className="
                    absolute h-[148px] w-[148px]
                    rounded-full
                    border border-dashed
                    border-teal-300/25
                "
            />

            {/* Main insurance symbol */}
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
                <ShieldCheck
                    size={68}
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
   AVAILABLE INSURANCE PRODUCT CARD
   ========================================================= */

function ProductCard({
    product,
    onRegister,
}) {
    return (
        <article
            className="
                group relative flex min-w-0
                flex-col overflow-hidden
                rounded-[22px]
                border border-slate-200/80
                bg-white
                shadow-sm
                transition-all duration-300
                hover:-translate-y-1
                hover:border-teal-200
                hover:shadow-xl
                hover:shadow-slate-200/60
                motion-reduce:transform-none
                motion-reduce:transition-none
            "
        >

            {/* Decorative product accent */}
            <div
                className="
                    h-1.5 w-full
                    bg-gradient-to-r
                    from-teal-500
                    via-teal-400
                    to-indigo-500
                "
                aria-hidden="true"
            />

            <div className="flex flex-1 flex-col p-5 sm:p-6">

                {/* Product identity */}
                <div className="mb-6 flex items-start gap-3">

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

                    <div className="min-w-0">

                        <p
                            className="
                                mb-1 break-words
                                text-[11px]
                                font-semibold
                                tracking-wide
                                text-teal-700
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


                {/* Sum insured */}
                <div
                    className="
                        mb-5 rounded-2xl
                        border border-teal-100
                        bg-gradient-to-br
                        from-teal-50
                        to-white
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
                            text-[#0F766E]
                        "
                    >
                        {formatCurrency(product.sumInsured)}
                    </p>
                </div>


                {/* Existing product details */}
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


                {/* Existing registration action */}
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
                        onClick={() => onRegister(product)}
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
   CUSTOMER DASHBOARD — FR1
   Customer profile, registered policies and available products
   ========================================================= */

export default function Dashboard() {
    const navigate = useNavigate();

    const { profile, logout } = useAuth();


    // Dashboard data and request state.
    const [policies, setPolicies] = useState([]);

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // Retrieve registered policies and available products.
    const loadDashboard = useCallback(async (signal) => {
        setLoading(true);
        setError("");

        try {
            const [policyResponse, productResponse] =
                await Promise.all([
                    api.get("/policies", { signal }),
                    api.get("/products", { signal }),
                ]);

            setPolicies(policyResponse.data);
            setProducts(productResponse.data);

        } catch (requestError) {
            if (signal?.aborted) {
                return;
            }

            if (requestError.response?.status === 401) {
                logout();
                return;
            }

            setError(getErrorMessage(requestError));

        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [logout]);


    // Load dashboard information when the page opens.
    useEffect(() => {
        const controller = new AbortController();

        loadDashboard(controller.signal);

        return () => controller.abort();
    }, [loadDashboard]);


    // Navigate to registration with selected product information.
    const handleRegistration = (product) => {
        navigate("/registration", {
            state: {
                product,
                recommendationItemId: null,
            },
        });
    };


    // Existing authenticated customer profile fields.
    const profileFields = [
        {
            label: "Full Name",
            value: profile?.fullName,
            icon: UserRound,
        },
        {
            label: "Date of Birth",
            value: formatDate(profile?.dateOfBirth),
            icon: CalendarDays,
        },
        {
            label: "Phone",
            value: profile?.phone,
            icon: Phone,
        },
        {
            label: "Email",
            value: profile?.email,
            icon: Mail,
        },
    ];


    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="min-w-0 space-y-7"
        >

            {/* =============================================
                CUSTOMER WELCOME SECTION
                ============================================= */}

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

                {/* Decorative grid pattern */}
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

                    {/* Personalized customer greeting */}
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
                            <ShieldCheck
                                size={15}
                                aria-hidden="true"
                            />

                            HEALTHDEKHO CUSTOMER PORTAL
                        </div>

                        <h2
                            className="
                                !text-white
                                break-words
                                text-[28px] font-bold
                                leading-tight
                                tracking-[-1px]
                                sm:text-[36px]
                            "
                        >
                            Welcome, {profile?.fullName}
                        </h2>

                        <p
                            className="
                                mt-3 max-w-xl
                                text-sm leading-[1.8]
                                text-slate-300
                                sm:text-[15px]
                            "
                        >
                            Manage your registered policies
                            and explore available insurance
                            products.
                        </p>


                        {/* Existing FR2 navigation */}
                        <button
                            type="button"
                            onClick={() =>
                                navigate("/recommendations")
                            }
                            className="
                                group btn btn-ai
                                mt-7 !min-h-[46px]
                            "
                        >
                            <Sparkles
                                size={18}
                                aria-hidden="true"
                            />

                            AI Recommendations

                            <ArrowRight
                                size={17}
                                className="
                                    transition-transform
                                    group-hover:translate-x-1
                                    motion-reduce:transition-none
                                "
                                aria-hidden="true"
                            />
                        </button>

                    </div>

                    <InsuranceSymbol />

                </div>

            </section>


            {/* =============================================
                CUSTOMER PROFILE
                ============================================= */}

            <section className="surface-card">

                <SectionHeading
                    icon={UserRound}
                    title="Customer Profile"
                    description="Your registered customer information"
                />

                <dl
                    className="
                        grid gap-4
                        sm:grid-cols-2
                        xl:grid-cols-4
                    "
                >
                    {profileFields.map((field) => {
                        const Icon = field.icon;

                        return (
                            <div
                                key={field.label}
                                className="
                                    group min-w-0
                                    rounded-2xl
                                    border border-slate-200/70
                                    bg-gradient-to-br
                                    from-slate-50 to-white
                                    p-4
                                    transition-all duration-200
                                    hover:border-teal-200
                                    hover:shadow-sm
                                "
                            >

                                {/* Profile field label */}
                                <dt
                                    className="
                                        flex items-center
                                        gap-2.5
                                        text-xs font-medium
                                        text-slate-500
                                    "
                                >
                                    <span
                                        className="
                                            flex h-9 w-9
                                            shrink-0
                                            items-center
                                            justify-center
                                            rounded-lg
                                            border border-teal-100
                                            bg-teal-50
                                            text-teal-700
                                        "
                                    >
                                        <Icon
                                            size={17}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    </span>

                                    {field.label}
                                </dt>

                                {/* Profile field value */}
                                <dd
                                    className="
                                        mt-3 break-words
                                        text-sm font-semibold
                                        leading-relaxed
                                        text-[#14243B]
                                    "
                                >
                                    {field.value || "—"}
                                </dd>

                            </div>
                        );
                    })}
                </dl>

            </section>


            {/* =============================================
                LOADING AND ERROR HANDLING
                ============================================= */}

            {loading && <LoadingSkeleton />}

            {!loading && error && (
                <div
                    className="alert alert-error"
                    role="alert"
                >
                    <AlertCircle
                        size={21}
                        className="shrink-0"
                        aria-hidden="true"
                    />

                    <div className="min-w-0 flex-1">

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => loadDashboard()}
                            className="
                                mt-3 inline-flex
                                items-center gap-2
                                rounded-lg
                                font-semibold
                            "
                        >
                            <RefreshCw
                                size={16}
                                aria-hidden="true"
                            />

                            Try again
                        </button>

                    </div>
                </div>
            )}


            {!loading && !error && (
                <>

                    {/* =====================================
                        REGISTERED INSURANCE POLICIES
                        ===================================== */}

                    <section className="surface-card">

                        <SectionHeading
                            icon={ShieldCheck}
                            title="Registered Insurance Policies"
                            description="
                                Insurance policies registered
                                under your account
                            "
                        />

                        {policies.length === 0 ? (
                            <EmptyState
                                icon={ShieldCheck}
                                title="No registered policies"
                                description="
                                    You have not registered
                                    any insurance policy.
                                "
                            />
                        ) : (
                            <div className="table-container">

                                <table className="data-table">

                                    <thead>
                                        <tr>
                                            <th scope="col">
                                                Policy Identifier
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
                                                Policy Start Date
                                            </th>

                                            <th scope="col">
                                                Policy Maturity Date
                                            </th>

                                            <th scope="col">
                                                Premium Frequency
                                            </th>

                                            <th scope="col">
                                                Premium Amount
                                            </th>

                                            <th scope="col">
                                                Sum Insured
                                            </th>

                                            <th scope="col">
                                                Policy Status
                                            </th>
                                        </tr>
                                    </thead>


                                    <tbody>
                                        {policies.map((policy) => (
                                            <tr key={policy.policyNumber}>

                                                {/* Policy identifier */}
                                                <td
                                                    className="
                                                        min-w-[160px]
                                                        break-all
                                                        text-xs
                                                        font-semibold
                                                        text-teal-700
                                                    "
                                                >
                                                    {policy.policyNumber}
                                                </td>


                                                {/* Policy name */}
                                                <td
                                                    className="
                                                        min-w-[190px]
                                                        font-semibold
                                                        text-[#14243B]
                                                    "
                                                >
                                                    {policy.policyName}
                                                </td>


                                                {/* Policy type */}
                                                <td>
                                                    <span
                                                        className="
                                                            inline-flex
                                                            rounded-lg
                                                            border
                                                            border-slate-200
                                                            bg-slate-50
                                                            px-2.5 py-1
                                                            text-xs
                                                            font-medium
                                                            text-slate-600
                                                        "
                                                    >
                                                        {formatStatus(
                                                            policy.policyType
                                                        )}
                                                    </span>
                                                </td>


                                                {/* Policy term */}
                                                <td className="whitespace-nowrap">
                                                    {policy.termMonths} months
                                                </td>


                                                {/* Policy start date */}
                                                <td className="whitespace-nowrap">
                                                    {formatDate(
                                                        policy.startDate
                                                    )}
                                                </td>


                                                {/* Policy maturity date */}
                                                <td className="whitespace-nowrap">
                                                    {formatDate(
                                                        policy.maturityDate
                                                    )}
                                                </td>


                                                {/* Premium frequency */}
                                                <td>
                                                    {formatStatus(
                                                        policy.premiumFrequency
                                                    )}
                                                </td>


                                                {/* Premium amount */}
                                                <td
                                                    className="
                                                        numeric-value
                                                        whitespace-nowrap
                                                        font-medium
                                                    "
                                                >
                                                    {formatCurrency(
                                                        policy.premiumAmount
                                                    )}
                                                </td>


                                                {/* Sum insured */}
                                                <td
                                                    className="
                                                        numeric-value
                                                        whitespace-nowrap
                                                        font-bold
                                                        text-[#14243B]
                                                    "
                                                >
                                                    {formatCurrency(
                                                        policy.sumInsured
                                                    )}
                                                </td>


                                                {/* Policy status */}
                                                <td>
                                                    <StatusBadge
                                                        status={policy.status}
                                                    />
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>


                    {/* =====================================
                        AVAILABLE INSURANCE PRODUCTS
                        ===================================== */}

                    <section className="surface-card">

                        <SectionHeading
                            icon={FilePlus}
                            title="Available Insurance Products"
                            description="
                                Explore insurance products
                                not already registered
                                under your account
                            "
                            accent="indigo"
                        />

                        {products.length === 0 ? (
                            <EmptyState
                                icon={FilePlus}
                                title="No available insurance products"
                                description="
                                    There are currently no
                                    additional insurance
                                    products available for
                                    registration.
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
                                {products.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onRegister={handleRegistration}
                                    />
                                ))}
                            </div>
                        )}

                    </section>

                </>
            )}

        </motion.div>
    );
}