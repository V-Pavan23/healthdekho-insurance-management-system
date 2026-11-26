import { Inbox } from "lucide-react";

// Reusable premium empty state for API responses without records.
export default function EmptyState({
    icon: Icon = Inbox,
    title = "No records found",
    description = "There are no records available.",
}) {
    return (
        <div
            className="
                empty-state
                animate-soft-appear
                relative isolate
                min-w-0 overflow-hidden
                rounded-2xl
                px-6 py-12
                sm:py-14
            "
        >
            {/* Subtle decorative background */}
            <div
                aria-hidden="true"
                className="
                    pointer-events-none
                    absolute inset-0 -z-10
                    bg-gradient-to-b
                    from-white via-white to-slate-50/70
                "
            />

            {/* Premium empty state illustration */}
            <div
                aria-hidden="true"
                className="
                    relative flex
                    h-32 w-32
                    shrink-0
                    items-center justify-center
                "
            >
                {/* Ambient teal glow */}
                <div
                    className="
                        absolute inset-4
                        rounded-full
                        bg-teal-100/60
                        blur-2xl
                    "
                />

                {/* Outer decorative orbit */}
                <div
                    className="
                        absolute inset-0
                        rounded-full
                        border border-dashed
                        border-teal-200/80
                    "
                />

                {/* Inner decorative orbit */}
                <div
                    className="
                        absolute inset-3
                        rounded-full
                        border border-teal-100
                        bg-teal-50/40
                    "
                />

                {/* Decorative accent points */}
                <span
                    className="
                        absolute right-3 top-4
                        h-2.5 w-2.5
                        rounded-full
                        bg-teal-400
                        ring-4 ring-white
                    "
                />

                <span
                    className="
                        absolute bottom-5 left-2
                        h-2 w-2
                        rounded-full
                        bg-indigo-300
                        ring-4 ring-white
                    "
                />

                <span
                    className="
                        absolute bottom-2 right-7
                        h-1.5 w-1.5
                        rounded-full
                        bg-teal-300
                    "
                />

                {/* Main illustration surface */}
                <div
                    className="
                        relative flex
                        h-[76px] w-[76px]
                        items-center justify-center
                        rounded-[24px]
                        border border-teal-100
                        bg-gradient-to-br
                        from-white via-teal-50 to-teal-100
                        shadow-lg shadow-teal-900/10
                    "
                >
                    <Icon
                        size={34}
                        strokeWidth={1.65}
                        className="text-teal-700"
                        aria-hidden="true"
                    />
                </div>
            </div>

            {/* Empty state heading and supporting description */}
            <div
                className="
                    relative flex
                    w-full max-w-md
                    flex-col items-center
                    gap-2.5
                    text-center
                "
            >
                <h3
                    className="
                        text-lg
                        font-bold
                        tracking-tight
                        text-slate-800
                        sm:text-xl
                    "
                >
                    {title}
                </h3>

                <p
                    className="
                        max-w-[400px]
                        text-sm
                        leading-relaxed
                        text-slate-500
                    "
                >
                    {description}
                </p>
            </div>

            {/* Decorative finishing accent */}
            <div
                aria-hidden="true"
                className="
                    mt-2
                    flex items-center
                    justify-center gap-1.5
                "
            >
                <span
                    className="
                        h-1 w-1
                        rounded-full
                        bg-teal-200
                    "
                />

                <span
                    className="
                        h-1 w-6
                        rounded-full
                        bg-gradient-to-r
                        from-teal-300 to-teal-500
                    "
                />

                <span
                    className="
                        h-1 w-1
                        rounded-full
                        bg-teal-200
                    "
                />
            </div>
        </div>
    );
}
