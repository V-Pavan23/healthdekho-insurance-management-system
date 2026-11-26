import {
    Menu,
    ChevronRight,
    LayoutDashboard,
    Sparkles,
    FilePlus,
    Wallet,
    Search,
} from "lucide-react";

import { useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/formatters";


/* =========================================================
   APPLICATION PAGE CONFIGURATION
   Corresponding to functional requirements FR1–FR5
   ========================================================= */

const PAGE_DETAILS = Object.freeze({
    "/dashboard": {
        title: "Dashboard",
        icon: LayoutDashboard,
    },

    "/recommendations": {
        title: "AI Recommendations",
        icon: Sparkles,
    },

    "/registration": {
        title: "Policy Registration",
        icon: FilePlus,
    },

    "/payments": {
        title: "Premium Payments",
        icon: Wallet,
    },

    "/search": {
        title: "Policy Search",
        icon: Search,
    },
});


/* =========================================================
   PREMIUM APPLICATION HEADER
   ========================================================= */

export default function Header({ onMenuClick }) {
    const { profile } = useAuth();
    const location = useLocation();

    // Resolve the current page title and navigation icon.
    const currentPage =
        PAGE_DETAILS[location.pathname] ||
        PAGE_DETAILS["/dashboard"];

    const PageIcon = currentPage.icon;

    // Generate initials from the authenticated customer name.
    const initials = getInitials(
        profile?.fullName || ""
    );

    const isAiPage =
        location.pathname === "/recommendations";

    return (
        <header
            className="
                sticky top-0 z-30
                border-b border-slate-200/80
                bg-white/90
                shadow-[0_4px_20px_rgba(15,23,42,0.025)]
                backdrop-blur-xl
            "
        >
            <div
                className="
                    mx-auto flex min-h-[88px]
                    w-full max-w-[1600px]
                    items-center justify-between
                    gap-3 px-4 py-4
                    sm:gap-5 sm:px-6
                    lg:px-8
                "
            >
                {/* Mobile navigation and page information */}
                <div
                    className="
                        flex min-w-0 flex-1
                        items-center gap-3
                        sm:gap-4
                    "
                >
                    {/* Mobile navigation menu button */}
                    <button
                        type="button"
                        onClick={onMenuClick}
                        className="
                            flex h-11 w-11 shrink-0
                            items-center justify-center
                            rounded-xl
                            border border-slate-200
                            bg-white text-slate-600
                            shadow-sm
                            transition-all duration-200
                            hover:border-teal-200
                            hover:bg-teal-50
                            hover:text-teal-700
                            lg:hidden
                        "
                        aria-label="Open navigation menu"
                    >
                        <Menu
                            size={21}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />
                    </button>

                    {/* Current page icon */}
                    <div
                        className={`
                            hidden h-12 w-12 shrink-0
                            items-center justify-center
                            rounded-[14px] border
                            sm:flex
                            ${isAiPage
                                ? `
                                    border-indigo-100
                                    bg-indigo-50
                                    text-indigo-600
                                `
                                : `
                                    border-teal-100
                                    bg-teal-50
                                    text-teal-700
                                `
                            }
                        `}
                        aria-hidden="true"
                    >
                        <PageIcon
                            size={23}
                            strokeWidth={1.8}
                        />
                    </div>

                    {/* Breadcrumb and page title */}
                    <div className="min-w-0">
                        <nav
                            className="
                                mb-1 hidden items-center
                                gap-1.5 text-[11px]
                                font-medium
                                sm:flex
                            "
                            aria-label="Breadcrumb"
                        >
                            <span className="text-slate-500">
                                Customer Portal
                            </span>

                            <ChevronRight
                                size={13}
                                strokeWidth={1.8}
                                className="text-slate-400"
                                aria-hidden="true"
                            />

                            <span
                                className={`
                                    truncate
                                    ${isAiPage
                                        ? "text-indigo-600"
                                        : "text-teal-700"
                                    }
                                `}
                                aria-current="page"
                            >
                                {currentPage.title}
                            </span>
                        </nav>

                        <h1
                            className="
                                truncate text-lg
                                font-bold leading-tight
                                tracking-[-0.5px]
                                text-[#14243B]
                                sm:text-[22px]
                            "
                        >
                            {currentPage.title}
                        </h1>
                    </div>
                </div>

                {/* Authenticated customer profile */}
                <div
                    className="
                        flex min-w-0 shrink-0
                        items-center gap-3
                    "
                >
                    {/* Premium customer profile container */}
                    <div
                        className="
                            flex items-center gap-3
                            rounded-2xl
                            sm:border sm:border-slate-200/80
                            sm:bg-gradient-to-br
                            sm:from-white sm:to-slate-50
                            sm:py-2 sm:pl-2 sm:pr-4
                            sm:shadow-sm
                        "
                    >
                        {/* Customer initials avatar */}
                        <div
                            className="
                                relative flex h-11 w-11
                                shrink-0 items-center
                                justify-center
                                overflow-hidden
                                rounded-xl
                                bg-gradient-to-br
                                from-teal-500 to-teal-800
                                text-sm font-bold
                                tracking-wide text-white
                                shadow-md shadow-teal-700/15
                            "
                            aria-hidden="true"
                        >
                            {/* Decorative avatar highlight */}
                            <span
                                className="
                                    pointer-events-none
                                    absolute -right-3 -top-3
                                    h-9 w-9 rounded-full
                                    bg-white/15
                                "
                            />

                            <span className="relative">
                                {initials}
                            </span>
                        </div>

                        {/* Existing customer name and email */}
                        <div
                            className="
                                hidden min-w-0
                                max-w-[180px]
                                md:block
                                xl:max-w-[240px]
                            "
                        >
                            <p
                                className="
                                    truncate text-[13px]
                                    font-semibold
                                    leading-relaxed
                                    text-[#14243B]
                                "
                                title={profile?.fullName}
                            >
                                {profile?.fullName}
                            </p>

                            <p
                                className="
                                    truncate text-[11px]
                                    leading-relaxed
                                    text-slate-500
                                "
                                title={profile?.email}
                            >
                                {profile?.email}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}