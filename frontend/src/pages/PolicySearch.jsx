import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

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


/* =========================================================
   SUPPORTED SEARCH COMBINATIONS
   ========================================================= */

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


// Initial search form values.
const INITIAL_FORM = {
    number: "",
    name: "",
    dob: "",
};


/* =========================================================
   REUSABLE SECTION HEADING
   ========================================================= */

function SectionHeading({
    icon: Icon,
    title,
    description,
}) {
    return (
        <div className="flex items-center gap-4">

            <div
                className="
                    flex h-12 w-12 shrink-0
                    items-center justify-center
                    rounded-[14px]
                    border border-teal-100
                    bg-teal-50 text-teal-700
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
   DECORATIVE SEARCH ILLUSTRATION
   ========================================================= */

function SearchIllustration() {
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
                    bg-teal-400/20
                    blur-3xl
                "
            />

            {/* Decorative outer orbit */}
            <div
                className="
                    absolute inset-0
                    rounded-full
                    border border-teal-300/15
                "
            />

            {/* Decorative inner orbit */}
            <div
                className="
                    absolute inset-4
                    rounded-full
                    border border-dashed
                    border-teal-300/25
                "
            />

            {/* Main search symbol */}
            <div
                className="
                    relative flex h-28 w-28
                    items-center justify-center
                    rounded-[30px]
                    border border-teal-300/25
                    bg-gradient-to-br
                    from-teal-400/20
                    to-teal-700/10
                    shadow-lg backdrop-blur-md
                "
            >
                <FileSearch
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
   POLICY SEARCH INTRODUCTION BANNER
   ========================================================= */

function SearchBanner() {
    return (
        <section
            className="
                relative isolate overflow-hidden
                rounded-[28px]
                bg-gradient-to-br
                from-[#0B172A]
                via-[#102A43]
                to-[#123D4D]
                p-6 sm:p-9
                shadow-[0_12px_35px_rgba(15,23,42,0.15)]
            "
        >

            {/* Decorative background grid */}
            <div
                className="
                    pointer-events-none
                    absolute inset-0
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
                    absolute -right-20 -top-20
                    h-80 w-80 rounded-full
                    bg-teal-400/20 blur-3xl
                "
                aria-hidden="true"
            />

            <div
                className="
                    pointer-events-none
                    absolute -bottom-32 left-1/3
                    h-80 w-80 rounded-full
                    bg-indigo-500/10 blur-3xl
                "
                aria-hidden="true"
            />

            <div
                className="
                    relative z-10 flex
                    items-center justify-between
                    gap-8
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
                        <FileSearch
                            size={15}
                            aria-hidden="true"
                        />

                        CUSTOMER INSURANCE POLICY SEARCH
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
                        Find your insurance policies
                    </h2>

                    <p
                        className="
                            mt-4 max-w-xl
                            text-sm leading-[1.8]
                            text-slate-300
                            sm:text-[15px]
                        "
                    >
                        Retrieve and review insurance
                        policies using your preferred
                        search criteria.
                    </p>

                </div>

                <SearchIllustration />

            </div>

        </section>
    );
}


/* =========================================================
   REUSABLE SEARCH MODE CARD
   ========================================================= */

function SearchModeCard({
    item,
    active,
    onSelect,
    disabled,
}) {
    const Icon = item.icon;

    return (
        <label
            className={`
                relative flex min-h-[116px]
                flex-col justify-between gap-4
                rounded-[18px] border p-5
                transition-all duration-200
                focus-within:ring-2
                focus-within:ring-teal-500/30

                ${disabled
                    ? "cursor-not-allowed opacity-70"
                    : "cursor-pointer"
                }

                ${active
                    ? `
                        border-teal-500
                        bg-gradient-to-br
                        from-teal-50 to-white
                        shadow-sm
                    `
                    : `
                        border-slate-200
                        bg-white
                        hover:border-teal-200
                        hover:bg-slate-50
                    `
                }
            `}
        >

            <div className="flex items-center justify-between">

                <div
                    className={`
                        flex h-11 w-11
                        items-center justify-center
                        rounded-xl border

                        ${active
                            ? `
                                border-teal-100
                                bg-white text-teal-700
                            `
                            : `
                                border-slate-100
                                bg-slate-50 text-slate-500
                            `
                        }
                    `}
                >
                    <Icon
                        size={23}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                </div>

                <input
                    type="radio"
                    name="searchMode"
                    value={item.value}
                    checked={active}
                    disabled={disabled}
                    onChange={() =>
                        onSelect(item.value)
                    }
                    className="
                        h-[18px] w-[18px]
                        cursor-pointer
                        accent-teal-600
                        disabled:cursor-not-allowed
                    "
                />

            </div>

            <span
                className={`
                    text-sm font-semibold
                    leading-relaxed

                    ${active
                        ? "text-teal-800"
                        : "text-slate-700"
                    }
                `}
            >
                {item.label}
            </span>

        </label>
    );
}


/* =========================================================
   REUSABLE SEARCH INPUT FIELD
   ========================================================= */

function SearchInput({
    id,
    name,
    label,
    icon: Icon,
    type = "text",
    value,
    placeholder,
    max,
    disabled,
    onChange,
}) {
    return (
        <div className="form-group min-w-0">

            <label
                htmlFor={id}
                className="form-label"
            >
                {label}
            </label>

            <div className="relative">

                <Icon
                    size={19}
                    strokeWidth={1.8}
                    className="
                        pointer-events-none
                        absolute left-4 top-1/2
                        z-10 -translate-y-1/2
                        text-slate-400
                    "
                    aria-hidden="true"
                />

                <input
                    id={id}
                    name={name}
                    type={type}
                    value={value}
                    placeholder={placeholder}
                    max={max}
                    disabled={disabled}
                    onChange={onChange}
                    className="
                        form-control
                        !min-h-[52px]
                        !rounded-xl
                        !pl-12
                    "
                    required
                />

            </div>

        </div>
    );
}


/* =========================================================
   CUSTOMER INSURANCE POLICY SEARCH — FR5
   ========================================================= */

export default function PolicySearch() {
    const { logout } = useAuth();

    const prefersReducedMotion = useReducedMotion();


    // Search criteria and form state.
    const [mode, setMode] = useState("number");

    const [form, setForm] = useState(INITIAL_FORM);


    // Search results and submitted criteria.
    const [results, setResults] = useState(null);

    const [submittedCriteria, setSubmittedCriteria] =
        useState(null);


    // Request and validation state.
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");


    /* =====================================================
       UPDATE SEARCH COMBINATION
       ===================================================== */

    const handleModeChange = (selectedMode) => {
        setMode(selectedMode);
        setForm(INITIAL_FORM);
        setResults(null);
        setSubmittedCriteria(null);
        setError("");
    };


    /* =====================================================
       UPDATE SEARCH INPUT VALUES
       ===================================================== */

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };


    /* =====================================================
       RETRIEVE MATCHING POLICIES FROM THE BACKEND
       ===================================================== */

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

            setError(
                getErrorMessage(requestError)
            );

        } finally {
            setLoading(false);
        }
    };


    /* =====================================================
       VALIDATE AND SUBMIT SEARCH CRITERIA
       ===================================================== */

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


        // Validate the selected FDE search combination.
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


    /* =====================================================
       SERVER-SIDE PAGINATION
       ===================================================== */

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


    /* =====================================================
       RESET SEARCH INPUTS AND RESULTS
       ===================================================== */

    const handleReset = () => {
        setMode("number");
        setForm(INITIAL_FORM);
        setResults(null);
        setSubmittedCriteria(null);
        setError("");
    };


    // Retrieve policies from the current server-side page.
    const policies = results?.content || [];


    // Calculate the displayed record range.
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
                POLICY SEARCH INTRODUCTION
                ============================================= */}

            <SearchBanner />


            {/* =============================================
                SEARCH CRITERIA FORM
                ============================================= */}

            <section className="surface-card">

                <div className="mb-7">

                    <SectionHeading
                        icon={Search}
                        title="Search Criteria"
                        description="
                            Select how you want to search
                            for insurance policies.
                        "
                    />

                </div>

                <form
                    onSubmit={handleSearch}
                    className="space-y-7"
                    aria-busy={loading}
                >

                    {/* Supported search combinations */}
                    <fieldset disabled={loading}>

                        <legend className="form-label mb-4">
                            Search By
                        </legend>

                        <div
                            className="
                                grid gap-4
                                sm:grid-cols-2
                                xl:grid-cols-3
                            "
                        >

                            {SEARCH_MODES.map((item) => (
                                <SearchModeCard
                                    key={item.value}
                                    item={item}
                                    active={mode === item.value}
                                    onSelect={handleModeChange}
                                    disabled={loading}
                                />
                            ))}

                        </div>

                    </fieldset>


                    {/* =====================================
                        DYNAMIC SEARCH FIELDS
                        ===================================== */}

                    <div
                        className="
                            rounded-[20px]
                            border border-slate-200/80
                            bg-slate-50/60
                            p-5 sm:p-6
                        "
                    >

                        <div
                            className="
                                grid gap-6
                                md:grid-cols-2
                            "
                        >

                            {/* Policy identifier */}
                            {(mode === "number" ||
                                mode === "combined") && (

                                <SearchInput
                                    id="searchNumber"
                                    name="number"
                                    label="Policy Identifier"
                                    icon={Fingerprint}
                                    value={form.number}
                                    placeholder="Enter policy identifier"
                                    disabled={loading}
                                    onChange={handleChange}
                                />

                            )}


                            {/* Customer name */}
                            {mode === "name" && (

                                <SearchInput
                                    id="searchName"
                                    name="name"
                                    label="Customer Name"
                                    icon={UserRound}
                                    value={form.name}
                                    placeholder="Enter customer name"
                                    disabled={loading}
                                    onChange={handleChange}
                                />

                            )}


                            {/* Date of birth */}
                            {mode === "combined" && (

                                <SearchInput
                                    id="searchDob"
                                    name="dob"
                                    label="Date of Birth"
                                    icon={CalendarDays}
                                    type="date"
                                    value={form.dob}
                                    max={getToday()}
                                    disabled={loading}
                                    onChange={handleChange}
                                />

                            )}

                        </div>

                    </div>


                    {/* =====================================
                        SEARCH ACTIONS
                        ===================================== */}

                    <div
                        className="
                            flex flex-wrap items-center
                            gap-3 border-t
                            border-slate-100 pt-6
                        "
                    >

                        <button
                            type="submit"
                            disabled={loading}
                            className="
                                btn btn-primary
                                !min-h-[48px]
                                !px-6
                            "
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
                                    <Search
                                        size={19}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                    Search Policies
                                </>
                            )}

                        </button>


                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleReset}
                            className="
                                btn btn-secondary
                                !min-h-[48px]
                                !px-5
                            "
                        >
                            <RotateCcw
                                size={18}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />

                            Reset
                        </button>

                    </div>

                </form>


                {/* =========================================
                    VALIDATION AND REQUEST ERRORS
                    ========================================= */}

                {error && (

                    <div
                        className="alert alert-error mt-6"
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

            </section>


            {/* =============================================
                LOADING INDICATOR
                ============================================= */}

            {loading && (

                <section
                    className="surface-card"
                    aria-busy="true"
                    aria-label="Loading search results"
                >

                    <div className="mb-6">

                        <SectionHeading
                            icon={FileSearch}
                            title="Searching Insurance Policies"
                            description="
                                Retrieving policies matching
                                your search criteria.
                            "
                        />

                    </div>

                    <LoadingSkeleton count={3} />

                </section>

            )}


            {/* =============================================
                POLICY SEARCH RESULTS
                ============================================= */}

            {!loading && results && (

                <section
                    className="
                        surface-card
                        animate-soft-appear
                    "
                >

                    <div
                        className="
                            mb-7 flex flex-wrap
                            items-center justify-between
                            gap-4
                        "
                    >

                        <SectionHeading
                            icon={FileSearch}
                            title="Search Results"
                            description="
                                Insurance policies matching
                                your search criteria.
                            "
                        />


                        {/* Matching policy count */}
                        <div
                            className="
                                inline-flex items-center
                                gap-2 rounded-full
                                border border-teal-100
                                bg-teal-50
                                px-4 py-2.5
                                text-xs font-semibold
                                text-teal-700
                            "
                            role="status"
                        >

                            <span
                                className="
                                    h-2 w-2 rounded-full
                                    bg-teal-500
                                "
                                aria-hidden="true"
                            />

                            {results.totalElements} matching

                            {results.totalElements === 1
                                ? " policy"
                                : " policies"}

                        </div>

                    </div>


                    {/* =====================================
                        EMPTY SEARCH RESULTS
                        ===================================== */}

                    {policies.length === 0 ? (

                        <div
                            className="
                                rounded-[22px]
                                border border-dashed
                                border-slate-200
                                bg-gradient-to-br
                                from-slate-50 to-white
                                py-6
                            "
                        >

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

                        </div>

                    ) : (

                        /* =================================
                           INSURANCE POLICY RESULTS TABLE
                           ================================= */

                        <div
                            className="
                                table-container
                                rounded-2xl
                                border border-slate-200
                            "
                        >

                            <table
                                className="
                                    data-table
                                    min-w-[1450px]
                                "
                            >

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

                                        <tr
                                            key={policy.policyNumber}
                                            className="
                                                transition-colors
                                                duration-200
                                            "
                                        >

                                            {/* Unique policy identifier */}
                                            <td
                                                className="
                                                    min-w-[190px]
                                                    break-all
                                                    font-medium
                                                    text-teal-700
                                                "
                                            >
                                                <div
                                                    className="
                                                        flex items-start
                                                        gap-2.5
                                                    "
                                                >

                                                    <Fingerprint
                                                        size={17}
                                                        strokeWidth={1.8}
                                                        className="
                                                            mt-0.5 shrink-0
                                                            text-teal-500
                                                        "
                                                        aria-hidden="true"
                                                    />

                                                    <span>
                                                        {policy.policyNumber}
                                                    </span>

                                                </div>
                                            </td>


                                            {/* Customer name */}
                                            <td
                                                className="
                                                    min-w-[150px]
                                                    font-medium
                                                    text-slate-700
                                                "
                                            >
                                                {policy.customerName}
                                            </td>


                                            {/* Customer date of birth */}
                                            <td className="whitespace-nowrap">

                                                {formatDate(
                                                    policy.dateOfBirth
                                                )}

                                            </td>


                                            {/* Insurance policy name */}
                                            <td
                                                className="
                                                    min-w-[190px]
                                                    font-semibold
                                                    text-[#14243B]
                                                "
                                            >
                                                {policy.policyName}
                                            </td>


                                            {/* Insurance policy type */}
                                            <td>

                                                <span
                                                    className="
                                                        inline-flex
                                                        whitespace-nowrap
                                                        rounded-lg
                                                        border
                                                        border-slate-200
                                                        bg-slate-50
                                                        px-2.5 py-1.5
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


                                            {/* Total premium payable */}
                                            <td
                                                className="
                                                    numeric-value
                                                    whitespace-nowrap
                                                    font-semibold
                                                    text-[#14243B]
                                                "
                                            >
                                                {formatCurrency(
                                                    policy.totalPremiumPayable
                                                )}
                                            </td>


                                            {/* Premium payment status */}
                                            <td>

                                                <StatusBadge
                                                    status={
                                                        policy.paymentStatus
                                                    }
                                                />

                                            </td>


                                            {/* Total premium paid */}
                                            <td
                                                className="
                                                    numeric-value
                                                    whitespace-nowrap
                                                    font-semibold
                                                    text-emerald-600
                                                "
                                            >
                                                {formatCurrency(
                                                    policy.totalPremiumPaid
                                                )}
                                            </td>


                                            {/* Remaining premium amount */}
                                            <td
                                                className="
                                                    numeric-value
                                                    whitespace-nowrap
                                                    font-semibold
                                                    text-amber-600
                                                "
                                            >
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
                                border-slate-200
                                pt-6
                            "
                        >

                            {/* Current record range */}
                            <p
                                className="
                                    text-sm text-slate-500
                                "
                            >

                                Showing{" "}

                                <span
                                    className="
                                        font-semibold
                                        text-slate-700
                                    "
                                >
                                    {firstRecord}–{lastRecord}
                                </span>

                                {" "}of{" "}

                                <span
                                    className="
                                        font-semibold
                                        text-slate-700
                                    "
                                >
                                    {results.totalElements}
                                </span>

                                {" "}records

                            </p>


                            {/* Pagination navigation */}
                            <nav
                                aria-label="Search result pagination"
                                className="
                                    flex flex-wrap
                                    items-center gap-3
                                "
                            >

                                <button
                                    type="button"
                                    disabled={
                                        loading || results.first
                                    }
                                    onClick={() =>
                                        handlePageChange(
                                            results.number - 1
                                        )
                                    }
                                    className="
                                        btn btn-secondary
                                        !min-h-[44px]
                                    "
                                >
                                    <ChevronLeft
                                        size={18}
                                        aria-hidden="true"
                                    />

                                    Previous
                                </button>


                                {/* Current page indicator */}
                                <span
                                    className="
                                        inline-flex
                                        min-h-[44px]
                                        items-center
                                        justify-center
                                        rounded-xl
                                        border border-teal-100
                                        bg-teal-50
                                        px-4 py-2
                                        text-sm font-semibold
                                        text-teal-700
                                    "
                                    aria-current="page"
                                >
                                    {results.number + 1}

                                    {" "}of{" "}

                                    {results.totalPages}
                                </span>


                                <button
                                    type="button"
                                    disabled={
                                        loading || results.last
                                    }
                                    onClick={() =>
                                        handlePageChange(
                                            results.number + 1
                                        )
                                    }
                                    className="
                                        btn btn-secondary
                                        !min-h-[44px]
                                    "
                                >
                                    Next

                                    <ChevronRight
                                        size={18}
                                        aria-hidden="true"
                                    />
                                </button>

                            </nav>

                        </div>

                    )}

                </section>

            )}

        </motion.div>
    );
}

