import {
    LayoutDashboard,
    Sparkles,
    FilePlus,
    Wallet,
    Search,
    LogOut,
    X,
    ChevronRight,
} from "lucide-react";

import {
    NavLink,
    useNavigate,
} from "react-router-dom";

import BrandLogo from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";


/* =========================================================
   CUSTOMER PORTAL NAVIGATION
   Navigation corresponding to functional requirements FR1–FR5
   ========================================================= */

const NAVIGATION_ITEMS = [
    {
        label: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "AI Recommendations",
        path: "/recommendations",
        icon: Sparkles,
    },
    {
        label: "Policy Registration",
        path: "/registration",
        icon: FilePlus,
    },
    {
        label: "Premium Payments",
        path: "/payments",
        icon: Wallet,
    },
    {
        label: "Policy Search",
        path: "/search",
        icon: Search,
    },
];


/* =========================================================
   RESPONSIVE APPLICATION SIDEBAR
   ========================================================= */

export default function Sidebar({
    isOpen = false,
    onClose,
}) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    // End the authenticated customer session.
    const handleLogout = () => {
        logout();

        navigate("/login", {
            replace: true,
        });
    };

    return (
        <>
            {/* Mobile navigation overlay */}
            {isOpen && (
                <button
                    type="button"
                    className="
                        fixed inset-0 z-40
                        bg-slate-950/60
                        backdrop-blur-sm
                        transition-opacity
                        lg:hidden
                    "
                    onClick={onClose}
                    aria-label="Close navigation"
                />
            )}

            {/* Premium application sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    isolate flex w-[270px] flex-col
                    overflow-hidden
                    border-r border-white/5
                    bg-gradient-to-b
                    from-[#0B172A]
                    via-[#10243A]
                    to-[#0B172A]
                    text-white
                    shadow-[8px_0_32px_rgba(15,23,42,0.08)]
                    transition-transform duration-300
                    motion-reduce:transition-none
                    lg:translate-x-0
                    ${isOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                    }
                `}
            >
                {/* Decorative background lighting */}
                <div
                    className="
                        pointer-events-none
                        absolute -left-24 -top-24 -z-10
                        h-64 w-64 rounded-full
                        bg-teal-400/10 blur-3xl
                    "
                    aria-hidden="true"
                />

                <div
                    className="
                        pointer-events-none
                        absolute -bottom-20 -right-24 -z-10
                        h-64 w-64 rounded-full
                        bg-indigo-500/10 blur-3xl
                    "
                    aria-hidden="true"
                />

                {/* Application branding */}
                <div
                    className="
                        flex shrink-0 items-center
                        justify-between gap-2
                        border-b border-white/10
                        px-5 py-8
                    "
                >
                    <BrandLogo variant="dark" />

                    {/* Mobile sidebar close button */}
                    <button
                        type="button"
                        className="
                            shrink-0 rounded-lg
                            border border-white/10
                            p-1.5 text-slate-300
                            transition-colors
                            hover:bg-white/10
                            hover:text-white
                            lg:hidden
                        "
                        onClick={onClose}
                        aria-label="Close sidebar"
                    >
                        <X
                            size={18}
                            aria-hidden="true"
                        />
                    </button>
                </div>

                {/* Functional requirement navigation */}
                <nav
                    className="
                        min-h-0 flex-1
                        overflow-y-auto
                        px-3.5 py-8
                    "
                    aria-label="Main navigation"
                >
                    {/* Navigation section heading */}
                    <div
                        className="
                            mb-5 flex items-center
                            gap-3 px-3
                        "
                    >
                        <span
                            className="
                                text-[10px]
                                font-semibold
                                tracking-[0.16em]
                                text-slate-400
                            "
                        >
                            CUSTOMER PORTAL
                        </span>

                        <div
                            className="
                                h-px flex-1
                                bg-white/10
                            "
                            aria-hidden="true"
                        />
                    </div>

                    {/* Customer navigation links */}
                    <div className="space-y-2">
                        {NAVIGATION_ITEMS.map((item) => {
                            const Icon = item.icon;

                            const isAiNavigation =
                                item.path === "/recommendations";

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `
                                            group relative
                                            flex min-h-[58px]
                                            items-center gap-3
                                            overflow-hidden
                                            rounded-xl border
                                            px-2.5 py-2
                                            text-[13px]
                                            font-medium
                                            transition-all
                                            duration-200
                                            ${isActive
                                                ? `
                                                    border-teal-400/30
                                                    bg-gradient-to-r
                                                    from-teal-700
                                                    to-teal-800
                                                    text-white
                                                    shadow-lg
                                                    shadow-teal-950/20
                                                `
                                                : `
                                                    border-transparent
                                                    text-slate-300
                                                    hover:border-white/10
                                                    hover:bg-white/[0.06]
                                                    hover:text-white
                                                `
                                            }
                                        `
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            {/* Active navigation indicator */}
                                            {isActive && (
                                                <span
                                                    className="
                                                        absolute left-0
                                                        top-1/2
                                                        h-7 w-[3px]
                                                        -translate-y-1/2
                                                        rounded-r-full
                                                        bg-teal-200
                                                    "
                                                    aria-hidden="true"
                                                />
                                            )}

                                            {/* Navigation icon container */}
                                            <span
                                                className={`
                                                    flex h-9 w-9
                                                    shrink-0
                                                    items-center
                                                    justify-center
                                                    rounded-lg border
                                                    transition-colors
                                                    duration-200
                                                    ${isActive
                                                        ? `
                                                            border-white/15
                                                            bg-white/15
                                                            text-white
                                                        `
                                                        : `
                                                            border-white/5
                                                            bg-white/[0.05]
                                                            group-hover:bg-white/10
                                                            ${isAiNavigation
                                                                ? "text-indigo-300"
                                                                : "text-slate-400 group-hover:text-teal-300"
                                                            }
                                                        `
                                                    }
                                                `}
                                            >
                                                <Icon
                                                    size={19}
                                                    strokeWidth={1.8}
                                                    aria-hidden="true"
                                                />
                                            </span>

                                            {/* Navigation label */}
                                            <span
                                                className="
                                                    min-w-0 flex-1
                                                    leading-snug
                                                "
                                            >
                                                {item.label}
                                            </span>

                                            {/* Active page indicator */}
                                            {isActive && (
                                                <ChevronRight
                                                    size={15}
                                                    strokeWidth={2}
                                                    className="
                                                        shrink-0
                                                        text-teal-200
                                                    "
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            );
                        })}
                    </div>
                </nav>

                {/* Customer session controls */}
                <div
                    className="
                        shrink-0
                        border-t border-white/10
                        px-3.5 py-5
                    "
                >
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="
                            group flex w-full
                            items-center gap-3
                            rounded-xl
                            border border-transparent
                            px-2.5 py-2.5
                            text-[13px] font-medium
                            text-slate-300
                            transition-all duration-200
                            hover:border-red-400/15
                            hover:bg-red-400/10
                            hover:text-red-200
                        "
                    >
                        {/* Logout icon container */}
                        <span
                            className="
                                flex h-9 w-9 shrink-0
                                items-center justify-center
                                rounded-lg
                                border border-white/5
                                bg-white/[0.05]
                                text-slate-400
                                transition-colors
                                group-hover:bg-red-400/10
                                group-hover:text-red-300
                            "
                        >
                            <LogOut
                                size={19}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </span>

                        <span className="flex-1 text-left">
                            Logout
                        </span>

                        <ChevronRight
                            size={15}
                            className="
                                text-slate-500
                                transition-colors
                                group-hover:text-red-300
                            "
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </aside>
        </>
    );
}