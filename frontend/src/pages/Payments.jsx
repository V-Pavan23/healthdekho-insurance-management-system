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
        <div className="mb-6 flex items-center gap-3">
            <div
                className="
                    flex h-11 w-11 shrink-0
                    items-center justify-center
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

// Reusable policy information field
function InformationField({ label, value }) {
    return (
        <div className="min-w-0">
            <dt className="text-xs text-slate-500">
                {label}
            </dt>

            <dd className="mt-2 break-words font-semibold">
                {value ?? "—"}
            </dd>
        </div>
    );
}

// Reusable premium summary card
function AmountCard({ label, amount, color }) {
    return (
        <div
            className="
                rounded-2xl border border-slate-200
                bg-slate-50 p-5
            "
        >
            <p className="text-sm text-slate-500">
                {label}
            </p>

            <p
                className={`
                    numeric-value mt-3 break-words
                    text-xl font-bold xl:text-2xl
                    ${color}
                `}
            >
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
                            PREMIUM PAYMENT MANAGEMENT
                        </p>

                        <h2
                            className="
                                text-2xl font-bold
                                tracking-tight sm:text-3xl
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
                        className="
                            hidden h-28 w-28 shrink-0
                            items-center justify-center
                            rounded-3xl
                            border border-teal-400/20
                            bg-teal-400/10 sm:flex
                        "
                        aria-hidden="true"
                    >
                        <Wallet
                            size={60}
                            strokeWidth={1.3}
                            className="text-teal-300"
                        />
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
                            className="form-control"
                            disabled={busy}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={busy}
                        className="btn btn-primary"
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
                                grid gap-6
                                rounded-2xl border
                                border-slate-200
                                bg-slate-50 p-5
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
                        <div className="mt-6">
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
                                className="progress-track"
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

                            <p className="mt-2 text-right text-xs text-slate-500">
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
                                        max-h-[580px]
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
                                                                        h-4 w-4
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
                                                                            !w-[130px]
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
                                        className="form-control"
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
                                        rounded-2xl
                                        border border-teal-100
                                        bg-teal-50 p-5
                                    "
                                >
                                    <p className="text-sm text-teal-800">
                                        Selected Payment Amount
                                    </p>

                                    <p
                                        className="
                                            numeric-value mt-2
                                            text-3xl font-bold
                                            text-teal-700
                                        "
                                    >
                                        {formatCurrency(
                                            selectedTotal
                                        )}
                                    </p>

                                    <p className="mt-2 text-xs text-teal-700">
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
                                    className="btn btn-secondary"
                                >
                                    Clear Selection
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        busy || selectedCount === 0
                                    }
                                    className="btn btn-primary"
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