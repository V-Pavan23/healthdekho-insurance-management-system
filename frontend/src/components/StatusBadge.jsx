import { formatStatus } from "../utils/formatters";

// Map backend status values to visual styles
const STATUS_STYLES = Object.freeze({
    ACTIVE: "status-success",
    PAID: "status-success",
    FULLY_PAID: "status-success",
    PARTIALLY_PAID: "status-warning",
    PENDING: "status-neutral",
    OVERDUE: "status-danger",
    HIGH: "status-success",
    MEDIUM: "status-warning",
    LOW: "status-neutral",
});

// Reusable policy, payment and suitability indicator
export default function StatusBadge({ status }) {
    const normalizedStatus = String(status ?? "")
        .trim()
        .toUpperCase();

    const statusStyle =
        STATUS_STYLES[normalizedStatus] || "status-neutral";

    return (
        <span className={`status-badge ${statusStyle}`}>
            <span
                className="h-1.5 w-1.5 rounded-full bg-current"
                aria-hidden="true"
            />

            {formatStatus(normalizedStatus) || "—"}
        </span>
    );
}