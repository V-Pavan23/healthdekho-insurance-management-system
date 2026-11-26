import { useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";

import {
    Wallet,
    Search,
    ShieldCheck,
    CalendarDays,
    History,
    CreditCard,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";

import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
    formatCurrency,
    formatDate,
    formatStatus,
    calculateProgress,
} from "../utils/formatters";

import StatusBadge from "../components/StatusBadge";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

// Reusable section heading
function SectionHeading({ icon: Icon, title, description }) {
    return (
        <div className="mb-7 flex items-center gap-4">
            <div
                className="
                    flex h-12 w-12 shrink-0
                    items-center justify-center
                    rounded-[14px] border border-teal-100 bg-teal-50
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

// Reusable policy information field
function InformationField({ label, value }) {
    return (
        <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-4">
            <dt className="text-xs text-slate-500">
                {label}
            </dt>

            <dd className="mt-3 break-words font-semibold text-[#14243B]">
                {value ?? "—"}
            </dd>
        </div>
    );
}

// Reusable premium summary card
function AmountCard({ label, amount, color }) {
    const isPaid = color === "text-emerald-600";
    const isRemaining = color === "text-amber-600";
    const Icon = isPaid ? CheckCircle2 : isRemaining ? CalendarDays : Wallet;

    const appearance = isPaid
        ? "border-emerald-100 from-emerald-50 to-white"
        : isRemaining
            ? "border-amber-100 from-amber-50 to-white"
            : "border-slate-200 from-slate-50 to-white";

    return (
        <div className={`min-w-0 rounded-[22px] border bg-gradient-to-br p-5 sm:p-6 ${appearance}`}>
            <div className="mb-5 flex items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-white ${color}`}>
                    <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <p className="text-sm font-medium text-slate-600">{label}</p>
            </div>
            <p className={`numeric-value break-words text-2xl font-bold tracking-tight xl:text-[28px] ${color}`}>
                {formatCurrency(amount)}
            </p>
        </div>
    );
}

// Insurance premium payment management - FR4
export default function Payments() {
    const { logout } = useAuth();

    const [policyNumber, setPolicyNumber] = useState("");
    const [detail, setDetail] = useState(null);

    const [amounts, setAmounts] = useState({});
    const [paymentMethod, setPaymentMethod] = useState("UPI");

    const [requestId, setRequestId] = useState(
        () => crypto.randomUUID()
    );

    const [searching, setSearching] = useState(false);
    const [paying, setPaying] = useState(false);

    const [searchError, setSearchError] = useState("");
    const [paymentError, setPaymentError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const policy = detail?.policy;
    const installments = detail?.installments || [];
    const history = detail?.history || [];

    const busy = searching || paying;

    // Calculate the selected payment amount for display
    const selectedTotal = Object.values(amounts).reduce(
        (total, amount) => total + (Number(amount) || 0),
        0
    );

    const selectedCount = Object.keys(amounts).length;

// Calculate scheduled premium completion without overdue penalties
const scheduledPremiumPaid = installments.reduce(
    (total, installment) => {
        const scheduledAmount = Number(installment.scheduledAmount);
        const paidAmount = Number(installment.paidAmount);

        return total + Math.min(paidAmount, scheduledAmount);
    },
    0
);

const paymentProgress = policy
    ? calculateProgress(
        scheduledPremiumPaid,
        policy.totalPremiumPayable
    )
    : 0;

    // Retrieve policy details and installment schedule
    const handleSearch = async (event) => {
        event.preventDefault();

        if (busy) {
            return;
        }

        const identifier = policyNumber.trim();

        setSearchError("");
        setPaymentError("");
        setSuccessMessage("");
        setDetail(null);
        setAmounts({});

        if (!identifier) {
            setSearchError(
                "Please enter a policy identifier."
            );

            return;
        }

        setSearching(true);

        try {
            const response = await api.get(
                `/policies/${encodeURIComponent(identifier)}`
            );

            setDetail(response.data);

            setRequestId(crypto.randomUUID());

        } catch (requestError) {
            if (requestError.response?.status === 401) {
                logout();
                return;
            }

            if (requestError.response?.status === 404) {
                setSearchError(
                    "No matching insurance policy was found."
                );

                return;
            }

            setSearchError(
                getErrorMessage(requestError)
            );

        } finally {
            setSearching(false);
        }
    };

    // Select or deselect an eligible installment
    const handleSelection = (installment, checked) => {
        setPaymentError("");
        setSuccessMessage("");

        setAmounts((previous) => {
            const updated = { ...previous };

            if (checked) {
                updated[installment.id] =
                    Number(installment.outstanding).toFixed(2);
            } else {
                delete updated[installment.id];
            }

            return updated;
        });

        setRequestId(crypto.randomUUID());
    };

    // Update the amount for a selected installment
    const handleAmountChange = (installmentId, value) => {
        setPaymentError("");

        setAmounts((previous) => ({
            ...previous,
            [installmentId]: value,
        }));

        setRequestId(crypto.randomUUID());
    };

    // Validate and record selected premium payments
    const handlePayment = async (event) => {
        event.preventDefault();

        if (busy || !policy) {
            return;
        }

        setPaymentError("");
        setSuccessMessage("");

        if (selectedCount === 0) {
            setPaymentError(
                "Please select at least one premium installment."
            );

            return;
        }

        // Validate every selected installment
        for (const [id, value] of Object.entries(amounts)) {
            const installment = installments.find(
                (item) => String(item.id) === id
            );

            const amount = Number(value);

            if (
                !installment ||
                !Number.isFinite(amount) ||
                amount <= 0 ||
                amount > Number(installment.outstanding) ||
                !/^\d+(\.\d{1,2})?$/.test(String(value))
            ) {
                setPaymentError(
                    "Enter a valid payment amount for each " +
                    "selected installment. The amount must " +
                    "not exceed the outstanding balance."
                );

                return;
            }
        }

        setPaying(true);

        try {
            // Match the existing backend payment request DTO
            const request = {
                requestId,
                paymentMethod,

                lines: Object.entries(amounts).map(
                    ([id, amount]) => ({
                        installmentId: Number(id),
                        amount: Number(amount),
                    })
                ),
            };

            const response = await api.post(
                `/policies/${encodeURIComponent(
                    policy.policyNumber
                )}/payments`,
                request
            );

            // Refresh all payment information using server data
            setDetail(response.data);
            setAmounts({});
            setRequestId(crypto.randomUUID());

            setSuccessMessage(
                "Premium payment recorded successfully."
            );

            toast.success(
                "Premium payment recorded successfully."
            );

        } catch (requestError) {
            if (requestError.response?.status === 401) {
                logout();
                return;
            }

            setPaymentError(
                getErrorMessage(requestError)
            );

        } finally {
            setPaying(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="min-w-0 space-y-7"
        >

            {/* =====================================
                PREMIUM PAYMENT INTRODUCTION
                ===================================== */}

            <section
                className="
                    relative isolate overflow-hidden
                    rounded-[28px] bg-gradient-to-br
                    from-[#0B172A] via-[#102A43] to-[#123D4D]
                    p-6 shadow-[0_12px_35px_rgba(15,23,42,0.15)] sm:p-9
                "
            >
                <div
                    className="
                        pointer-events-none absolute
                        -right-20 -top-20
                        h-80 w-80 rounded-full
                        bg-teal-400/20 blur-[100px]
                    "
                    aria-hidden="true"
                />

                <div
                    className="pointer-events-none absolute inset-0 -z-10 opacity-[0.045]"
                    style={{
                        backgroundImage: "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
                        backgroundSize: "36px 36px",
                    }}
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
                                mb-5 inline-flex rounded-full border border-teal-300/20
                                bg-teal-400/10 px-3.5 py-1.5 text-[10px]
                                font-semibold tracking-[0.12em] text-teal-200
                            "
                        >
                            PREMIUM PAYMENT MANAGEMENT
                        </p>

                        <h2
                            className="
                                text-[28px] font-bold leading-tight
                                tracking-[-1px] sm:text-[36px]
                            "
                            style={{ color: "#FFFFFF" }}
                        >
                            Stay on top of your premiums
                        </h2>

                        <p
                            className="
                                mt-3 max-w-xl text-sm
                                leading-relaxed text-slate-300
                            "
                        >
                            Retrieve your insurance policy,
                            manage premium installments
                            and view your payment history.
                        </p>
                    </div>

                    <div
                        className="relative hidden h-[180px] w-[180px] shrink-0 items-center justify-center md:flex"
                        aria-hidden="true"
                    >
                        <div className="absolute h-36 w-36 rounded-full bg-teal-400/20 blur-3xl" />
                        <div className="absolute h-[176px] w-[176px] rounded-full border border-teal-300/10" />
                        <div className="absolute h-[148px] w-[148px] rounded-full border border-dashed border-teal-300/25" />
                        <div className="relative flex h-[112px] w-[112px] items-center justify-center rounded-[30px] border border-teal-300/25 bg-gradient-to-br from-teal-400/20 to-teal-700/10 backdrop-blur-md">
                            <Wallet size={64} strokeWidth={1.4} className="text-teal-200" />
                        </div>
                        <span className="absolute left-4 top-10 h-2 w-2 rounded-full bg-teal-300" />
                        <span className="absolute bottom-5 right-8 h-2 w-2 rounded-full bg-indigo-300" />
                    </div>
                </div>
            </section>

            {/* =====================================
                POLICY SEARCH
                ===================================== */}

            <section className="surface-card">
                <SectionHeading
                    icon={Search}
                    title="Search Insurance Policy"
                    description="
                        Retrieve an existing policy
                        using its unique policy identifier
                    "
                />

                <form
                    onSubmit={handleSearch}
                    className="
                        flex flex-col gap-4
                        sm:flex-row sm:items-end
                    "
                >
                    <div className="form-group flex-1">
                        <label
                            htmlFor="paymentPolicyNumber"
                            className="form-label"
                        >
                            Policy Identifier
                        </label>

                        <input
                            id="paymentPolicyNumber"
                            type="text"
                            value={policyNumber}
                            onChange={(event) =>
                                setPolicyNumber(
                                    event.target.value
                                )
                            }
                            placeholder="Enter policy identifier"
                            className="form-control !min-h-[50px]"
                            disabled={busy}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={busy}
                        className="btn btn-primary !min-h-[50px]"
                    >
                        {searching ? (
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

                                Search Policy
                            </>
                        )}
                    </button>
                </form>

                {searchError && (
                    <div
                        className="alert alert-error mt-5"
                        role="alert"
                    >
                        <AlertCircle
                            size={19}
                            className="shrink-0"
                        />

                        <span>{searchError}</span>
                    </div>
                )}
            </section>

            {/* Policy retrieval loading indicator */}
            {searching && <LoadingSkeleton count={3} />}

            {!searching && policy && (
                <>

                    {/* =====================================
                        RETRIEVED POLICY INFORMATION
                        ===================================== */}

                    <section className="surface-card">
                        <SectionHeading
                            icon={ShieldCheck}
                            title="Insurance Policy Information"
                            description="
                                Details of the retrieved
                                insurance policy
                            "
                        />

                        <dl
                            className="
                                grid gap-4
                                sm:grid-cols-2
                                xl:grid-cols-3
                            "
                        >
                            <InformationField
                                label="Policy Identifier"
                                value={policy.policyNumber}
                            />

                            <InformationField
                                label="Customer Name"
                                value={policy.customerName}
                            />

                            <InformationField
                                label="Policy Name"
                                value={policy.policyName}
                            />

                            <InformationField
                                label="Policy Term"
                                value={`${policy.termMonths} months`}
                            />

                            <InformationField
                                label="Policy Start Date"
                                value={formatDate(
                                    policy.startDate
                                )}
                            />

                            <InformationField
                                label="Policy Maturity Date"
                                value={formatDate(
                                    policy.maturityDate
                                )}
                            />
                        </dl>

                        {/* Financial summary */}
                        <div
                            className="
                                mt-6 grid gap-4
                                md:grid-cols-3
                            "
                        >
                            <AmountCard
                                label="Total Premium Payable"
                                amount={
                                    policy.totalPremiumPayable
                                }
                                color="text-slate-800"
                            />

                            <AmountCard
                                label="Total Premium Paid"
                                amount={
                                    policy.totalPremiumPaid
                                }
                                color="text-emerald-600"
                            />

                            <AmountCard
                                label="Total Remaining Premium Amount"
                                amount={
                                    policy.remainingPremium
                                }
                                color="text-amber-600"
                            />
                        </div>

                        {/* Visual representation of payment progress */}
                        <div className="mt-6 rounded-[22px] border border-teal-100 bg-gradient-to-br from-teal-50/60 to-white p-5 sm:p-6">
                            <div
                                className="
                                    mb-3 flex flex-wrap
                                    items-center
                                    justify-between gap-3
                                "
                            >
                                <span className="text-sm font-medium">
                                    Premium Payment Progress
                                </span>

                                <StatusBadge
                                    status={policy.paymentStatus}
                                />
                            </div>

                            <div
                                className="progress-track !h-3"
                                role="progressbar"
                                aria-label="Premium payment progress"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={
                                    Math.round(paymentProgress)
                                }
                            >
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${paymentProgress}%`,
                                    }}
                                    transition={{ duration: 0.6 }}
                                    className="progress-fill"
                                />
                            </div>

                            <p className="mt-3 text-right text-lg font-bold tabular-nums text-teal-700">
                                {paymentProgress.toFixed(2)}%
                            </p>
                        </div>
                    </section>

                    {/* =====================================
                        PREMIUM INSTALLMENT SCHEDULE
                        ===================================== */}

                    <form
                        onSubmit={handlePayment}
                        className="space-y-7"
                    >
                        <section className="surface-card">
                            <SectionHeading
                                icon={CalendarDays}
                                title="Premium Installment Schedule"
                                description="
                                    Select one or more unpaid
                                    installments to record payment
                                "
                            />

                            {/* Penalty rule information */}
                            <div className="alert alert-info mb-6">
                                <AlertCircle
                                    size={20}
                                    className="shrink-0"
                                />

                                <p className="text-sm">
                                    A 10% penalty applies to the
                                    outstanding premium amount
                                    after the one-month grace period.
                                    Penalties and outstanding balances
                                    are calculated by the server.
                                </p>
                            </div>

                            {installments.length === 0 ? (
                                <EmptyState
                                    icon={CalendarDays}
                                    title="No premium installments"
                                    description="
                                        No installment schedule
                                        is available for this policy.
                                    "
                                />
                            ) : (
                                <div
                                    className="
                                        table-container
                                        max-h-[580px] rounded-xl border border-slate-200
                                        overflow-auto
                                    "
                                >
                                    <table className="data-table">
                                        <thead className="sticky top-0 z-10">
                                            <tr>
                                                <th scope="col">
                                                    Installment Number
                                                </th>

                                                <th scope="col">
                                                    Premium Amount
                                                </th>

                                                <th scope="col">
                                                    Due Date
                                                </th>

                                                <th scope="col">
                                                    Grace Period End Date
                                                </th>

                                                <th scope="col">
                                                    Paid Amount
                                                </th>

                                                <th scope="col">
                                                    Penalty Amount
                                                </th>

                                                <th scope="col">
                                                    Outstanding Amount
                                                </th>

                                                <th scope="col">
                                                    Payment Status
                                                </th>

                                                <th scope="col">
                                                    Payment Selection
                                                </th>

                                                <th scope="col">
                                                    Amount to Pay
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {installments.map(
                                                (installment) => {
                                                    const selected =
                                                        Object.prototype
                                                            .hasOwnProperty.call(
                                                                amounts,
                                                                installment.id
                                                            );

                                                    const eligible =
                                                        Number(
                                                            installment.outstanding
                                                        ) > 0 &&
                                                        installment.paymentStatus !==
                                                            "PAID";

                                                    return (
                                                        <tr
                                                            key={installment.id}
                                                            className={
                                                                selected
                                                                    ? "bg-teal-50/60"
                                                                    : ""
                                                            }
                                                        >
                                                            <td className="font-semibold">
                                                                {
                                                                    installment
                                                                        .installmentNumber
                                                                }
                                                            </td>

                                                            <td className="numeric-value whitespace-nowrap">
                                                                {formatCurrency(
                                                                    installment.scheduledAmount
                                                                )}
                                                            </td>

                                                            <td className="whitespace-nowrap">
                                                                {formatDate(
                                                                    installment.dueDate
                                                                )}
                                                            </td>

                                                            <td className="whitespace-nowrap">
                                                                {formatDate(
                                                                    installment.gracePeriodEndDate
                                                                )}
                                                            </td>

                                                            <td className="numeric-value whitespace-nowrap text-emerald-600">
                                                                {formatCurrency(
                                                                    installment.paidAmount
                                                                )}
                                                            </td>

                                                            <td className="numeric-value whitespace-nowrap text-amber-600">
                                                                {formatCurrency(
                                                                    installment.penalty
                                                                )}
                                                            </td>

                                                            <td className="numeric-value whitespace-nowrap font-semibold">
                                                                {formatCurrency(
                                                                    installment.outstanding
                                                                )}
                                                            </td>

                                                            <td>
                                                                <StatusBadge
                                                                    status={
                                                                        installment.paymentStatus
                                                                    }
                                                                />
                                                            </td>

                                                            <td className="text-center">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selected}
                                                                    disabled={
                                                                        !eligible || busy
                                                                    }
                                                                    onChange={(event) =>
                                                                        handleSelection(
                                                                            installment,
                                                                            event.target.checked
                                                                        )
                                                                    }
                                                                    aria-label={
                                                                        `Select installment ${
                                                                            installment.installmentNumber
                                                                        }`
                                                                    }
                                                                    className="
                                                                        h-5 w-5 rounded
                                                                        cursor-pointer
                                                                        accent-teal-600
                                                                        disabled:cursor-not-allowed
                                                                    "
                                                                />
                                                            </td>

                                                            <td>
                                                                {selected ? (
                                                                    <input
                                                                        type="number"
                                                                        min="0.01"
                                                                        max={
                                                                            installment.outstanding
                                                                        }
                                                                        step="0.01"
                                                                        value={
                                                                            amounts[
                                                                                installment.id
                                                                            ]
                                                                        }
                                                                        disabled={busy}
                                                                        onChange={(event) =>
                                                                            handleAmountChange(
                                                                                installment.id,
                                                                                event.target.value
                                                                            )
                                                                        }
                                                                        aria-label={
                                                                            `Payment amount for installment ${
                                                                                installment.installmentNumber
                                                                            }`
                                                                        }
                                                                        className="
                                                                            form-control
                                                                            !w-[140px] !min-h-[44px]
                                                                        "
                                                                        required
                                                                    />
                                                                ) : (
                                                                    <span className="text-slate-400">
                                                                        —
                                                                    </span>
                                                                )}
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

                        {/* =====================================
                            PAYMENT PROCESSING
                            ===================================== */}

                        <section className="surface-card">
                            <SectionHeading
                                icon={CreditCard}
                                title="Premium Payment"
                                description="
                                    Review selected installments
                                    and record the payment
                                "
                            />

                            <div
                                className="
                                    grid gap-6
                                    lg:grid-cols-2
                                "
                            >
                                {/* Existing payment method field */}
                                <div className="form-group">
                                    <label
                                        htmlFor="paymentMethod"
                                        className="form-label"
                                    >
                                        Payment Method
                                    </label>

                                    <select
                                        id="paymentMethod"
                                        value={paymentMethod}
                                        disabled={busy}
                                        onChange={(event) => {
                                            setPaymentMethod(
                                                event.target.value
                                            );

                                            setRequestId(
                                                crypto.randomUUID()
                                            );
                                        }}
                                        className="form-control !min-h-[50px]"
                                    >
                                        <option value="UPI">
                                            UPI
                                        </option>

                                        <option value="CARD">
                                            Card
                                        </option>

                                        <option value="NET_BANKING">
                                            Net Banking
                                        </option>
                                    </select>
                                </div>

                                {/* Selected payment summary */}
                                <div
                                    className="
                                        rounded-[24px]
                                        bg-gradient-to-br from-[#115E59] via-[#0F766E] to-[#0D9488]
                                        p-6 shadow-lg shadow-teal-900/10
                                    "
                                >
                                    <p className="text-sm font-medium text-teal-100">
                                        Selected Payment Amount
                                    </p>

                                    <p
                                        className="
                                            numeric-value mt-2
                                            text-[34px] font-bold tracking-tight
                                            text-white
                                        "
                                    >
                                        {formatCurrency(
                                            selectedTotal
                                        )}
                                    </p>

                                    <p className="mt-3 text-xs text-teal-100">
                                        {selectedCount} installment(s)
                                        selected
                                    </p>
                                </div>
                            </div>

                            {paymentError && (
                                <div
                                    className="alert alert-error mt-5"
                                    role="alert"
                                >
                                    <AlertCircle
                                        size={20}
                                        className="shrink-0"
                                    />

                                    <span>{paymentError}</span>
                                </div>
                            )}

                            {successMessage && (
                                <div
                                    className="alert alert-success mt-5"
                                    role="status"
                                >
                                    <CheckCircle2
                                        size={20}
                                        className="shrink-0"
                                    />

                                    <span>{successMessage}</span>
                                </div>
                            )}

                            <div
                                className="
                                    mt-6 flex flex-wrap
                                    items-center
                                    justify-end gap-3
                                "
                            >
                                <button
                                    type="button"
                                    disabled={
                                        busy || selectedCount === 0
                                    }
                                    onClick={() => {
                                        setAmounts({});
                                        setPaymentError("");
                                        setRequestId(
                                            crypto.randomUUID()
                                        );
                                    }}
                                    className="btn btn-secondary !min-h-[50px]"
                                >
                                    Clear Selection
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        busy || selectedCount === 0
                                    }
                                    className="btn btn-primary !min-h-[50px]"
                                >
                                    {paying ? (
                                        <>
                                            <span
                                                className="spinner"
                                                aria-hidden="true"
                                            />

                                            Recording Payment...
                                        </>
                                    ) : (
                                        <>
                                            <Wallet size={19} />

                                            Record Payment
                                        </>
                                    )}
                                </button>
                            </div>
                        </section>
                    </form>

                    {/* =====================================
                        PREMIUM PAYMENT HISTORY
                        ===================================== */}

                    <section className="surface-card">
                        <SectionHeading
                            icon={History}
                            title="Premium Payment History"
                            description="
                                Recorded premium payment
                                transactions for this policy
                            "
                        />

                        {history.length === 0 ? (
                            <EmptyState
                                icon={History}
                                title="No payment history"
                                description="
                                    No premium payments have
                                    been recorded for this policy.
                                "
                            />
                        ) : (
                            <div className="table-container">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th scope="col">
                                                Transaction Reference
                                            </th>

                                            <th scope="col">
                                                Installment Number
                                            </th>

                                            <th scope="col">
                                                Payment Date
                                            </th>

                                            <th scope="col">
                                                Amount Paid
                                            </th>

                                            <th scope="col">
                                                Penalty Amount
                                            </th>

                                            <th scope="col">
                                                Payment Method
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {history.map((payment) => {
                                            const installment =
                                                installments.find(
                                                    (item) =>
                                                        item.id ===
                                                        payment.installmentId
                                                );

                                            return (
                                                <tr
                                                    key={
                                                        payment.transactionReference
                                                    }
                                                >
                                                    <td
                                                        className="
                                                            min-w-[180px]
                                                            break-all
                                                            font-medium
                                                            text-teal-700
                                                        "
                                                    >
                                                        {
                                                            payment
                                                                .transactionReference
                                                        }
                                                    </td>

                                                    <td>
                                                        {
                                                            installment
                                                                ?.installmentNumber ??
                                                            "—"
                                                        }
                                                    </td>

                                                    <td className="whitespace-nowrap">
                                                        {formatDate(
                                                            payment.paymentDate
                                                        )}
                                                    </td>

                                                    <td className="numeric-value whitespace-nowrap font-semibold text-emerald-600">
                                                        {formatCurrency(
                                                            payment.amountPaid
                                                        )}
                                                    </td>

                                                    <td className="numeric-value whitespace-nowrap text-amber-600">
                                                        {formatCurrency(
                                                            payment.penaltyAmount
                                                        )}
                                                    </td>

                                                    <td>
                                                        {formatStatus(
                                                            payment.paymentMethod
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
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