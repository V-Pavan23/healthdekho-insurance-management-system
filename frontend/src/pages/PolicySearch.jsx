import { useState } from "react";
import { motion } from "motion/react";

import {
    Search,
    FileSearch,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    Fingerprint,
    UserRound,
    CalendarDays,
} from "lucide-react";

import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
    formatCurrency,
    formatDate,
    formatStatus,
    getToday,
} from "../utils/formatters";

import StatusBadge from "../components/StatusBadge";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

// Search combinations permitted by the FDE assessment
const SEARCH_MODES = [
    {
        value: "number",
        label: "Policy Identifier",
        icon: Fingerprint,
    },
    {
        value: "name",
        label: "Customer Name",
        icon: UserRound,
    },
    {
        value: "combined",
        label: "Policy Identifier and Date of Birth",
        icon: CalendarDays,
    },
];

// Initial search form values
const INITIAL_FORM = {
    number: "",
    name: "",
    dob: "",
};

// Customer insurance policy search - FR5
export default function PolicySearch() {
    const { logout } = useAuth();

    const [mode, setMode] = useState("number");
    const [form, setForm] = useState(INITIAL_FORM);

    const [results, setResults] = useState(null);
    const [submittedCriteria, setSubmittedCriteria] =
        useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Update the selected search combination
    const handleModeChange = (selectedMode) => {
        setMode(selectedMode);
        setForm(INITIAL_FORM);
        setResults(null);
        setSubmittedCriteria(null);
        setError("");
    };

    // Update individual search input values
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Retrieve a specific page of matching policies
    const executeSearch = async (criteria, page = 0) => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/search", {
                params: {
                    ...criteria,
                    page,
                },
            });

            setResults(response.data);
            setSubmittedCriteria(criteria);

        } catch (requestError) {
            if (requestError.response?.status === 401) {
                logout();
                return;
            }

            setResults(null);
            setError(getErrorMessage(requestError));

        } finally {
            setLoading(false);
        }
    };

    // Validate and submit the selected search criteria
    const handleSearch = async (event) => {
        event.preventDefault();

        if (loading) {
            return;
        }

        setError("");
        setResults(null);
        setSubmittedCriteria(null);

        const policyNumber = form.number.trim();
        const customerName = form.name.trim();

        let criteria;

        switch (mode) {
            case "number":
                if (!policyNumber) {
                    setError(
                        "Please enter a policy identifier."
                    );

                    return;
                }

                criteria = {
                    number: policyNumber,
                };

                break;

            case "name":
                if (!customerName) {
                    setError(
                        "Please enter the customer name."
                    );

                    return;
                }

                criteria = {
                    name: customerName,
                };

                break;

            case "combined":
                if (!policyNumber || !form.dob) {
                    setError(
                        "Please enter both the policy " +
                        "identifier and date of birth."
                    );

                    return;
                }

                if (form.dob > getToday()) {
                    setError(
                        "Date of birth cannot be in the future."
                    );

                    return;
                }

                criteria = {
                    number: policyNumber,
                    dob: form.dob,
                };

                break;

            default:
                setError("Invalid search criteria.");
                return;
        }

        await executeSearch(criteria, 0);
    };

    // Navigate between server-side result pages
    const handlePageChange = (page) => {
        if (
            loading ||
            !submittedCriteria ||
            !results ||
            page < 0 ||
            page >= results.totalPages
        ) {
            return;
        }

        executeSearch(submittedCriteria, page);
    };

    // Clear search inputs and results
    const handleReset = () => {
        setMode("number");
        setForm(INITIAL_FORM);
        setResults(null);
        setSubmittedCriteria(null);
        setError("");
    };

    const policies = results?.content || [];

    const firstRecord =
        results && policies.length > 0
            ? results.number * results.size + 1
            : 0;

    const lastRecord =
        results && policies.length > 0
            ? firstRecord + policies.length - 1
            : 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="min-w-0 space-y-7"
        >

            {/* =====================================
                POLICY SEARCH INTRODUCTION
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
                            CUSTOMER INSURANCE POLICY SEARCH
                        </p>

                        <h2
                            className="
                                text-2xl font-bold
                                tracking-tight sm:text-3xl
                            "
                            style={{ color: "#FFFFFF" }}
                        >
                            Find your insurance policies
                        </h2>

                        <p
                            className="
                                mt-3 max-w-xl
                                text-sm leading-relaxed
                                text-slate-300
                            "
                        >
                            Retrieve and review insurance
                            policies using your preferred
                            search criteria.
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
                        <FileSearch
                            size={60}
                            strokeWidth={1.3}
                            className="text-teal-300"
                        />
                    </div>
                </div>
            </section>

            {/* =====================================
                SEARCH CRITERIA FORM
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
                        <Search
                            size={23}
                            className="text-teal-700"
                        />
                    </div>

                    <div>
                        <h2 className="section-title">
                            Search Criteria
                        </h2>

                        <p className="section-description">
                            Select how you want to search
                            for insurance policies.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="space-y-6"
                >

                    {/* Supported search combinations */}
                    <fieldset disabled={loading}>
                        <legend className="form-label mb-3">
                            Search By
                        </legend>

                        <div
                            className="
                                grid gap-3
                                lg:grid-cols-3
                            "
                        >
                            {SEARCH_MODES.map((item) => {
                                const Icon = item.icon;
                                const active = mode === item.value;

                                return (
                                    <label
                                        key={item.value}
                                        className={`
                                            flex cursor-pointer
                                            items-center gap-3
                                            rounded-xl border p-4
                                            transition-colors
                                            ${
                                                active
                                                    ? "border-teal-500 bg-teal-50"
                                                    : "border-slate-200 bg-white hover:bg-slate-50"
                                            }
                                        `}
                                    >
                                        <input
                                            type="radio"
                                            name="searchMode"
                                            value={item.value}
                                            checked={active}
                                            onChange={() =>
                                                handleModeChange(
                                                    item.value
                                                )
                                            }
                                            className="
                                                h-4 w-4
                                                accent-teal-600
                                            "
                                        />

                                        <Icon
                                            size={20}
                                            className={
                                                active
                                                    ? "text-teal-700"
                                                    : "text-slate-500"
                                            }
                                        />

                                        <span className="text-sm font-medium">
                                            {item.label}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

                    {/* Dynamic search fields */}
                    <div className="grid gap-6 md:grid-cols-2">

                        {/* Policy identifier */}
                        {(mode === "number" ||
                            mode === "combined") && (
                            <div className="form-group">
                                <label
                                    htmlFor="searchNumber"
                                    className="form-label"
                                >
                                    Policy Identifier
                                </label>

                                <input
                                    id="searchNumber"
                                    name="number"
                                    type="text"
                                    value={form.number}
                                    onChange={handleChange}
                                    placeholder="Enter policy identifier"
                                    disabled={loading}
                                    className="form-control"
                                    required
                                />
                            </div>
                        )}

                        {/* Customer name */}
                        {mode === "name" && (
                            <div className="form-group">
                                <label
                                    htmlFor="searchName"
                                    className="form-label"
                                >
                                    Customer Name
                                </label>

                                <input
                                    id="searchName"
                                    name="name"
                                    type="text"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter customer name"
                                    disabled={loading}
                                    className="form-control"
                                    required
                                />
                            </div>
                        )}

                        {/* Date of birth */}
                        {mode === "combined" && (
                            <div className="form-group">
                                <label
                                    htmlFor="searchDob"
                                    className="form-label"
                                >
                                    Date of Birth
                                </label>

                                <input
                                    id="searchDob"
                                    name="dob"
                                    type="date"
                                    value={form.dob}
                                    max={getToday()}
                                    onChange={handleChange}
                                    disabled={loading}
                                    className="form-control"
                                    required
                                />
                            </div>
                        )}
                    </div>

                    {/* Search actions */}
                    <div className="flex flex-wrap gap-3">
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

                                    Searching...
                                </>
                            ) : (
                                <>
                                    <Search size={18} />

                                    Search Policies
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleReset}
                            className="btn btn-secondary"
                        >
                            <RotateCcw size={17} />

                            Reset
                        </button>
                    </div>
                </form>

                {/* Validation and request errors */}
                {error && (
                    <div
                        className="alert alert-error mt-6"
                        role="alert"
                    >
                        <AlertCircle
                            size={20}
                            className="shrink-0"
                        />

                        <span>{error}</span>
                    </div>
                )}
            </section>

            {/* =====================================
                LOADING INDICATOR
                ===================================== */}

            {loading && <LoadingSkeleton count={3} />}

            {/* =====================================
                POLICY SEARCH RESULTS
                ===================================== */}

            {!loading && results && (
                <section className="surface-card">
                    <div
                        className="
                            mb-6 flex flex-wrap
                            items-center justify-between
                            gap-4
                        "
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className="
                                    flex h-11 w-11
                                    items-center justify-center
                                    rounded-xl bg-teal-50
                                "
                            >
                                <FileSearch
                                    size={23}
                                    className="text-teal-700"
                                />
                            </div>

                            <div>
                                <h2 className="section-title">
                                    Search Results
                                </h2>

                                <p className="section-description">
                                    Insurance policies matching
                                    your search criteria
                                </p>
                            </div>
                        </div>

                        <span
                            className="
                                rounded-full bg-teal-50
                                px-4 py-2 text-xs
                                font-semibold text-teal-700
                            "
                        >
                            {results.totalElements} matching
                            {results.totalElements === 1
                                ? " policy"
                                : " policies"}
                        </span>
                    </div>

                    {policies.length === 0 ? (
                        <EmptyState
                            icon={FileSearch}
                            title="No matching policies found"
                            description="
                                No insurance policies match
                                the supplied search criteria.
                                Verify the information and
                                try again.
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
                                            Customer Name
                                        </th>

                                        <th scope="col">
                                            Date of Birth
                                        </th>

                                        <th scope="col">
                                            Policy Name
                                        </th>

                                        <th scope="col">
                                            Policy Type
                                        </th>

                                        <th scope="col">
                                            Policy Start Date
                                        </th>

                                        <th scope="col">
                                            Policy Maturity Date
                                        </th>

                                        <th scope="col">
                                            Total Premium Payable
                                        </th>

                                        <th scope="col">
                                            Premium Payment Status
                                        </th>

                                        <th scope="col">
                                            Total Premium Paid
                                        </th>

                                        <th scope="col">
                                            Remaining Premium
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {policies.map((policy) => (
                                        <tr key={policy.policyNumber}>
                                            <td
                                                className="
                                                    min-w-[170px]
                                                    break-all
                                                    font-medium
                                                    text-teal-700
                                                "
                                            >
                                                {policy.policyNumber}
                                            </td>

                                            <td className="min-w-[150px] font-medium">
                                                {policy.customerName}
                                            </td>

                                            <td className="whitespace-nowrap">
                                                {formatDate(
                                                    policy.dateOfBirth
                                                )}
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
                                                {formatDate(
                                                    policy.startDate
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap">
                                                {formatDate(
                                                    policy.maturityDate
                                                )}
                                            </td>

                                            <td className="numeric-value whitespace-nowrap font-semibold">
                                                {formatCurrency(
                                                    policy.totalPremiumPayable
                                                )}
                                            </td>

                                            <td>
                                                <StatusBadge
                                                    status={
                                                        policy.paymentStatus
                                                    }
                                                />
                                            </td>

                                            <td className="numeric-value whitespace-nowrap text-emerald-600">
                                                {formatCurrency(
                                                    policy.totalPremiumPaid
                                                )}
                                            </td>

                                            <td className="numeric-value whitespace-nowrap font-semibold text-amber-600">
                                                {formatCurrency(
                                                    policy.remainingPremium
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* =====================================
                        SERVER-SIDE PAGINATION
                        ===================================== */}

                    {results.totalElements > 0 && (
                        <div
                            className="
                                mt-6 flex flex-wrap
                                items-center justify-between
                                gap-4 border-t
                                border-slate-200 pt-5
                            "
                        >
                            <p className="text-sm text-slate-500">
                                Showing {firstRecord}–{lastRecord}
                                {" "}of {results.totalElements} records
                            </p>

                            <nav
                                aria-label="Search result pagination"
                                className="flex items-center gap-3"
                            >
                                <button
                                    type="button"
                                    disabled={loading || results.first}
                                    onClick={() =>
                                        handlePageChange(
                                            results.number - 1
                                        )
                                    }
                                    className="btn btn-secondary"
                                >
                                    <ChevronLeft size={18} />

                                    Previous
                                </button>

                                <span
                                    className="
                                        rounded-lg bg-teal-50
                                        px-4 py-3 text-sm
                                        font-semibold text-teal-700
                                    "
                                    aria-current="page"
                                >
                                    {results.number + 1}
                                    {" "}of{" "}
                                    {results.totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={loading || results.last}
                                    onClick={() =>
                                        handlePageChange(
                                            results.number + 1
                                        )
                                    }
                                    className="btn btn-secondary"
                                >
                                    Next

                                    <ChevronRight size={18} />
                                </button>
                            </nav>
                        </div>
                    )}
                </section>
            )}
        </motion.div>
    );
}