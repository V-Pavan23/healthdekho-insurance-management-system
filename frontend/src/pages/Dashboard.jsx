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

// Customer dashboard, policy discovery and registration - FR1
export default function Dashboard() {
    const navigate = useNavigate();

    const { profile, logout } = useAuth();

    const [policies, setPolicies] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Retrieve registered policies and available products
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

    // Load dashboard information when the page opens
    useEffect(() => {
        const controller = new AbortController();

        loadDashboard(controller.signal);

        return () => controller.abort();
    }, [loadDashboard]);

    // Navigate to registration with selected product information
    const handleRegistration = (product) => {
        navigate("/registration", {
            state: {
                product,
                recommendationItemId: null,
            },
        });
    };

    // Authenticated customer profile fields
    const profileFields = [
        {
            label: "Full Name",
            value: profile?.fullName,
        },
        {
            label: "Date of Birth",
            value: formatDate(profile?.dateOfBirth),
        },
        {
            label: "Phone",
            value: profile?.phone,
        },
        {
            label: "Email",
            value: profile?.email,
        },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="min-w-0 space-y-7"
        >

            {/* =====================================
                CUSTOMER WELCOME SECTION
                ===================================== */}

            <section
                className="
                    relative overflow-hidden
                    rounded-3xl bg-[#0B213B]
                    p-6 shadow-lg sm:p-9
                "
            >
                {/* Decorative background */}
                <div
                    className="
                        pointer-events-none absolute
                        -right-24 -top-24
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
                            HEALTHDEKHO CUSTOMER PORTAL
                        </p>

                        <h2
                            className="
                                text-2xl font-bold
                                tracking-tight text-white
                                sm:text-3xl
                            "
                        >
                            Welcome, {profile?.fullName}
                        </h2>

                        <p
                            className="
                                mt-3 max-w-xl
                                text-sm leading-relaxed
                                text-slate-300
                            "
                        >
                            Manage your registered policies
                            and explore available insurance
                            products.
                        </p>

                        {/* FR2 entry point from the dashboard */}
                        <button
                            type="button"
                            onClick={() =>
                                navigate("/recommendations")
                            }
                            className="btn btn-ai mt-6"
                        >
                            <Sparkles size={18} />

                            AI Recommendations

                            <ArrowRight size={17} />
                        </button>
                    </div>

                    <div
                        className="
                            hidden h-32 w-32 shrink-0
                            items-center justify-center
                            rounded-3xl
                            border border-teal-400/20
                            bg-teal-400/10 sm:flex
                        "
                        aria-hidden="true"
                    >
                        <ShieldCheck
                            size={76}
                            strokeWidth={1.2}
                            className="text-teal-300"
                        />
                    </div>
                </div>
            </section>

            {/* =====================================
                CUSTOMER PROFILE
                ===================================== */}

            <section className="surface-card">
                <div className="mb-6 flex items-center gap-3">
                    <div
                        className="
                            flex h-11 w-11
                            items-center justify-center
                            rounded-xl bg-teal-50
                        "
                    >
                        <UserRound
                            size={22}
                            className="text-teal-700"
                        />
                    </div>

                    <div>
                        <h2 className="section-title">
                            Customer Profile
                        </h2>

                        <p className="section-description">
                            Your registered customer information
                        </p>
                    </div>
                </div>

                <dl
                    className="
                        grid gap-5
                        sm:grid-cols-2 xl:grid-cols-4
                    "
                >
                    {profileFields.map((field) => (
                        <div
                            key={field.label}
                            className="
                                min-w-0 rounded-xl
                                border border-slate-100
                                bg-slate-50 p-4
                            "
                        >
                            <dt className="text-xs text-slate-500">
                                {field.label}
                            </dt>

                            <dd
                                className="
                                    mt-2 break-words
                                    font-semibold text-slate-800
                                "
                            >
                                {field.value || "—"}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>

            {/* =====================================
                LOADING AND ERROR HANDLING
                ===================================== */}

            {loading && <LoadingSkeleton />}

            {!loading && error && (
                <div
                    className="alert alert-error"
                    role="alert"
                >
                    <AlertCircle
                        size={20}
                        className="shrink-0"
                    />

                    <div className="flex-1">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => loadDashboard()}
                            className="
                                mt-3 inline-flex
                                items-center gap-2
                                font-semibold
                            "
                        >
                            <RefreshCw size={15} />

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
                        <div className="mb-6 flex items-center gap-3">
                            <div
                                className="
                                    flex h-11 w-11
                                    items-center justify-center
                                    rounded-xl bg-teal-50
                                "
                            >
                                <ShieldCheck
                                    size={23}
                                    className="text-teal-700"
                                />
                            </div>

                            <div>
                                <h2 className="section-title">
                                    Registered Insurance Policies
                                </h2>

                                <p className="section-description">
                                    Insurance policies registered
                                    under your account
                                </p>
                            </div>
                        </div>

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
                                                <td
                                                    className="
                                                        min-w-[160px]
                                                        break-all
                                                        font-medium
                                                        text-teal-700
                                                    "
                                                >
                                                    {policy.policyNumber}
                                                </td>

                                                <td className="min-w-[190px] font-semibold">
                                                    {policy.policyName}
                                                </td>

                                                <td>
                                                    {formatStatus(
                                                        policy.policyType
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap">
                                                    {policy.termMonths} months
                                                </td>

                                                <td className="whitespace-nowrap">
                                                    {formatDate(
                                                        policy.startDate
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap">
                                                    {formatDate(
                                                        policy.maturityDate
                                                    )}
                                                </td>

                                                <td>
                                                    {formatStatus(
                                                        policy.premiumFrequency
                                                    )}
                                                </td>

                                                <td className="numeric-value whitespace-nowrap">
                                                    {formatCurrency(
                                                        policy.premiumAmount
                                                    )}
                                                </td>

                                                <td className="numeric-value whitespace-nowrap font-semibold">
                                                    {formatCurrency(
                                                        policy.sumInsured
                                                    )}
                                                </td>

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
                        <div className="mb-6 flex items-center gap-3">
                            <div
                                className="
                                    flex h-11 w-11
                                    items-center justify-center
                                    rounded-xl bg-indigo-50
                                "
                            >
                                <FilePlus
                                    size={23}
                                    className="text-indigo-600"
                                />
                            </div>

                            <div>
                                <h2 className="section-title">
                                    Available Insurance Products
                                </h2>

                                <p className="section-description">
                                    Explore insurance products
                                    not already registered
                                    under your account
                                </p>
                            </div>
                        </div>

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
                                                Action
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {products.map((product) => (
                                            <tr key={product.id}>
                                                <td className="whitespace-nowrap font-medium text-teal-700">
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

                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary"
                                                        onClick={() =>
                                                            handleRegistration(
                                                                product
                                                            )
                                                        }
                                                    >
                                                        Register

                                                        <ArrowRight size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}
        </motion.div>
    );
}