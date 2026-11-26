import { ShieldPlus } from "lucide-react";


/* =========================================================
   HEALTHDEKHO BRAND IDENTITY
   Reusable branding for light and dark application surfaces
   ========================================================= */

export default function BrandLogo({
    variant = "light",
    compact = false,
}) {
    const isDark = variant === "dark";

    return (
        <div
            className="
                flex min-w-0
                items-center gap-3
            "
        >

            {/* Premium brand symbol */}
            <div
                className={`
                    relative isolate
                    flex h-12 w-12 shrink-0
                    items-center justify-center
                    overflow-hidden
                    rounded-[14px]
                    border border-white/20
                    bg-gradient-to-br
                    from-teal-400
                    via-teal-600
                    to-teal-800
                    ${isDark
                        ? "shadow-lg shadow-teal-500/20"
                        : "shadow-lg shadow-teal-700/20"
                    }
                `}
            >

                {/* Decorative upper highlight */}
                <span
                    className="
                        pointer-events-none
                        absolute -right-4 -top-4
                        h-10 w-10 rounded-full
                        bg-white/20
                    "
                    aria-hidden="true"
                />

                {/* Decorative lower highlight */}
                <span
                    className="
                        pointer-events-none
                        absolute -bottom-5 -left-5
                        h-12 w-12 rounded-full
                        bg-white/10
                    "
                    aria-hidden="true"
                />

                {/* Health insurance brand icon */}
                <ShieldPlus
                    size={29}
                    strokeWidth={1.8}
                    className="
                        relative z-10
                        text-white
                        drop-shadow-sm
                    "
                    aria-hidden="true"
                />

            </div>


            {/* Brand name and application identity */}
            {!compact && (
                <div
                    className="
                        flex min-w-0
                        flex-col gap-0.5
                    "
                >

                    {/* HealthDekho brand name */}
                    <span
                        className={`
                            whitespace-nowrap
                            text-[21px] font-bold
                            leading-tight
                            tracking-[-0.8px]
                            ${isDark
                                ? "text-white"
                                : "text-[#0B172A]"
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


                    {/* Application subtitle */}
                    <span
                        className={`
                            whitespace-nowrap
                            text-[10px]
                            font-medium
                            leading-relaxed
                            tracking-[0.02em]
                            ${isDark
                                ? "text-slate-400"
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