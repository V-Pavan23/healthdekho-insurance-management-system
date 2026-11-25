// Reusable loading placeholder for asynchronous API requests
export default function LoadingSkeleton({ count = 3 }) {
    return (
        <div
            className="space-y-5"
            role="status"
            aria-live="polite"
            aria-busy="true"
        >
            <span className="sr-only">
                Loading information. Please wait.
            </span>

            <div className="skeleton h-6 w-48" />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: count }, (_, index) => (
                    <div
                        key={index}
                        className="surface-card space-y-4"
                        aria-hidden="true"
                    >
                        <div className="skeleton h-10 w-10" />

                        <div className="skeleton h-4 w-3/4" />

                        <div className="skeleton h-8 w-1/2" />

                        <div className="skeleton h-3 w-full" />

                        <div className="skeleton h-3 w-2/3" />
                    </div>
                ))}
            </div>
        </div>
    );
}