import { ShieldPlus } from "lucide-react";

// Reusable HealthDekho brand identity
export default function BrandLogo({
    variant = "light",
    compact = false,
}) {
    const isDark = variant === "dark";

    return (
        <div className="flex items-center gap-3">
            {/* Brand symbol */}
            <div
                className="
                    flex h-12 w-12 shrink-0
                    items-center justify-center
                    rounded-xl
                    bg-gradient-to-br
                    from-teal-500 to-teal-700
                    shadow-md
                "
            >
                <ShieldPlus
                    size={28}
                    strokeWidth={1.8}
                    className="text-white"
                    aria-hidden="true"
                />
            </div>

            {/* Brand name and application title */}
            {!compact && (
                <div className="flex flex-col">
                    <span
                        className={`
                            text-xl font-bold
                            leading-tight tracking-tight
                            ${isDark
                                ? "text-white"
                                : "text-[#0B213B]"
                            }
                        `}
                    >
                        Health
                        <span
                            className={
                                isDark
                                    ? "text-teal-300"
                                    : "text-teal-600"
                            }
                        >
                            Dekho
                        </span>
                    </span>

                    <span
                        className={`
                            text-[11px] font-medium
                            tracking-wide
                            ${isDark
                                ? "text-slate-300"
                                : "text-slate-500"
                            }
                        `}
                    >
                        Insurance Management
                    </span>
                </div>
            )}
        </div>
    );
}