// Reusable premium loading placeholder for asynchronous API requests.

export default function LoadingSkeleton({ count = 3 }) {
    return (
        <div
            className="
                animate-soft-appear
                min-w-0 space-y-6
            "
            role="status"
            aria-live="polite"
            aria-busy="true"
        >
            {/* Accessible loading announcement */}
            <span className="sr-only">
                Loading information. Please wait.
            </span>

            {/* Loading section header */}
            <div
                aria-hidden="true"
                className="
                    flex items-center
                    justify-between gap-4
                "
            >
                <div className="flex items-center gap-3">
                    <div
                        className="
                            skeleton
                            h-12 w-12
                            shrink-0
                            rounded-2xl
                        "
                    />

                    <div className="space-y-2.5">
                        <div className="skeleton h-5 w-40 sm:w-48" />

                        <div className="skeleton h-3 w-28 sm:w-36" />
                    </div>
                </div>

                <div
                    className="
                        hidden items-center gap-2
                        rounded-full
                        border border-teal-100
                        bg-teal-50
                        px-3.5 py-2
                        sm:flex
                    "
                >
                    <span
                        className="
                            h-2 w-2
                            animate-pulse
                            rounded-full
                            bg-teal-500
                            motion-reduce:animate-none
                        "
                    />

                    <span className="text-xs font-medium text-teal-700">
                        Loading
                    </span>
                </div>
            </div>

            {/* Responsive loading card grid */}
            <div
                aria-hidden="true"
                className="
                    grid min-w-0
                    grid-cols-1 gap-5
                    sm:grid-cols-2
                    xl:grid-cols-3
                "
            >
                {Array.from({ length: count }, (_, index) => (
                    <div
                        key={index}
                        className="
                            surface-card
                            relative isolate
                            min-w-0 overflow-hidden
                        "
                    >
                        {/* Decorative premium card accent */}
                        <div
                            className="
                                absolute inset-x-0 top-0
                                h-1
                                bg-gradient-to-r
                                from-teal-200
                                via-teal-100
                                to-indigo-100
                            "
                        />

                        {/* Card content */}
                        <div className="space-y-5">

                            {/* Card header */}
                            <div
                                className="
                                    flex items-center
                                    justify-between gap-3
                                "
                            >
                                <div
                                    className="
                                        skeleton
                                        h-12 w-12
                                        shrink-0
                                        rounded-2xl
                                    "
                                />

                                <div
                                    className="
                                        skeleton
                                        h-6 w-20
                                        !rounded-full
                                    "
                                />
                            </div>

                            {/* Primary information placeholders */}
                            <div className="space-y-3">
                                <div className="skeleton h-4 w-3/4" />

                                <div className="skeleton h-3 w-1/2" />
                            </div>

                            {/* Financial information placeholder */}
                            <div
                                className="
                                    space-y-3
                                    rounded-2xl
                                    border border-slate-100
                                    bg-slate-50/80
                                    p-4
                                "
                            >
                                <div className="skeleton h-3 w-24" />

                                <div className="skeleton h-8 w-2/3" />
                            </div>

                            {/* Supporting information placeholders */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="min-w-0 space-y-2.5">
                                    <div className="skeleton h-3 w-3/4" />

                                    <div className="skeleton h-4 w-full" />
                                </div>

                                <div className="min-w-0 space-y-2.5">
                                    <div className="skeleton h-3 w-2/3" />

                                    <div className="skeleton h-4 w-4/5" />
                                </div>
                            </div>

                            {/* Section divider */}
                            <div className="h-px bg-slate-100" />

                            {/* Additional information placeholders */}
                            <div className="space-y-2.5">
                                <div className="skeleton h-3 w-full" />

                                <div className="skeleton h-3 w-4/5" />

                                <div className="skeleton h-3 w-2/3" />
                            </div>

                            {/* Action button placeholder */}
                            <div
                                className="
                                    skeleton
                                    h-11 w-full
                                    rounded-xl
                                "
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
