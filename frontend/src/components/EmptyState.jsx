import { Inbox } from "lucide-react";

// Reusable empty state for API responses without records
export default function EmptyState({
    icon: Icon = Inbox,
    title = "No records found",
    description = "There are no records available.",
}) {
    return (
        <div className="empty-state">
            {/* Empty state illustration */}
            <div
                className="
                    flex h-16 w-16
                    items-center justify-center
                    rounded-full bg-teal-50
                "
            >
                <Icon
                    size={30}
                    strokeWidth={1.6}
                    className="text-teal-600"
                    aria-hidden="true"
                />
            </div>

            {/* Empty state message */}
            <h3 className="text-lg font-semibold">
                {title}
            </h3>

            <p className="max-w-md text-sm text-slate-500">
                {description}
            </p>
        </div>
    );
}