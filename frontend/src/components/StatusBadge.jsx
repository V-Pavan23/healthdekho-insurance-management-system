import {
    ShieldCheck,
    CheckCircle2,
    CircleCheck,
    CircleDashed,
    Clock3,
    AlertTriangle,
    TrendingUp,
    MinusCircle,
    ArrowDownRight,
    Circle,
} from "lucide-react";

import { formatStatus } from "../utils/formatters";


// Map backend status values to semantic colors and icons.

const STATUS_CONFIG = Object.freeze({
    ACTIVE: {
        style: "status-success",
        icon: ShieldCheck,
    },

    PAID: {
        style: "status-success",
        icon: CheckCircle2,
    },

    FULLY_PAID: {
        style: "status-success",
        icon: CircleCheck,
    },

    PARTIALLY_PAID: {
        style: "status-warning",
        icon: CircleDashed,
    },

    PENDING: {
        style: "status-neutral",
        icon: Clock3,
    },

    OVERDUE: {
        style: "status-danger",
        icon: AlertTriangle,
    },

    HIGH: {
        style: "status-success",
        icon: TrendingUp,
    },

    MEDIUM: {
        style: "status-warning",
        icon: MinusCircle,
    },

    LOW: {
        style: "status-neutral",
        icon: ArrowDownRight,
    },
});


// Default appearance for unknown or unavailable status values.

const DEFAULT_STATUS_CONFIG = Object.freeze({
    style: "status-neutral",
    icon: Circle,
});


// Reusable premium policy, payment and AI suitability indicator.

export default function StatusBadge({ status }) {

    // Normalize backend status values consistently.
    const normalizedStatus = String(status ?? "")
        .trim()
        .toUpperCase();


    // Resolve the corresponding semantic style and icon.
    const statusConfig = Object.hasOwn(
        STATUS_CONFIG,
        normalizedStatus
    )
        ? STATUS_CONFIG[normalizedStatus]
        : DEFAULT_STATUS_CONFIG;


    // Resolve the status-specific icon component.
    const StatusIcon = statusConfig.icon;


    // Preserve the existing status formatting behavior.
    const statusLabel =
        formatStatus(normalizedStatus) || "—";


    return (
        <span
            className={`
                status-badge
                ${statusConfig.style}
                relative isolate
                inline-flex shrink-0
                items-center justify-center
                gap-1.5
                overflow-hidden
                !px-2.5 !py-1.5
                !text-[11px]
                !font-semibold
                leading-none
                shadow-sm
                transition-shadow
                duration-200
                hover:shadow-md
                motion-reduce:transition-none
            `}
        >
            {/* Subtle premium surface highlight */}
            <span
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute inset-0 -z-10
                    rounded-full
                    bg-gradient-to-b
                    from-white/30
                    to-transparent
                "
            />

            {/* Status-specific visual indicator */}
            <StatusIcon
                size={13}
                strokeWidth={2}
                className="
                    shrink-0
                    text-current
                "
                aria-hidden="true"
            />

            {/* Human-readable backend status */}
            <span className="whitespace-nowrap">
                {statusLabel}
            </span>
        </span>
    );
}

