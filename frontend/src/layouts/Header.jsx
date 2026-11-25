import {
    Menu,
    ChevronRight,
} from "lucide-react";

import { useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/formatters";

// Page titles corresponding to application routes
const PAGE_TITLES = Object.freeze({
    "/dashboard": "Dashboard",
    "/recommendations": "AI Recommendations",
    "/registration": "Policy Registration",
    "/payments": "Premium Payments",
    "/search": "Policy Search",
});

// Application header with authenticated customer details
export default function Header({ onMenuClick }) {
    const { profile } = useAuth();
    const location = useLocation();

    const pageTitle =
        PAGE_TITLES[location.pathname] || "Dashboard";

    const initials = getInitials(profile?.fullName || "");

    return (
        <header
            className="
                sticky top-0 z-30
                border-b border-slate-200
                bg-white/95 backdrop-blur-md
            "
        >
            <div
                className="
                    flex min-h-[84px]
                    items-center justify-between
                    gap-4 px-4 py-4
                    sm:px-6 lg:px-8
                "
            >
                {/* Mobile menu and current page title */}
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onMenuClick}
                        className="
                            rounded-lg border border-slate-200
                            p-2.5 text-slate-600
                            hover:bg-slate-50
                            lg:hidden
                        "
                        aria-label="Open navigation menu"
                    >
                        <Menu size={21} />
                    </button>

                    <div className="min-w-0">
                        {/* Current page breadcrumb */}
                        <div
                            className="
                                mb-1 hidden items-center gap-1
                                text-xs text-slate-500
                                sm:flex
                            "
                        >
                            <span>Customer Portal</span>

                            <ChevronRight
                                size={13}
                                aria-hidden="true"
                            />

                            <span>{pageTitle}</span>
                        </div>

                        <h1
                            className="
                                truncate text-lg
                                font-bold tracking-tight
                                sm:text-xl
                            "
                        >
                            {pageTitle}
                        </h1>
                    </div>
                </div>

                {/* Authenticated customer information */}
                <div
                    className="
                        flex shrink-0
                        items-center gap-3
                    "
                >
                    {/* Customer avatar */}
                    <div
                        className="
                            flex h-11 w-11
                            items-center justify-center
                            rounded-full bg-teal-50
                            text-sm font-bold text-teal-700
                            ring-1 ring-teal-100
                        "
                        aria-hidden="true"
                    >
                        {initials}
                    </div>

                    {/* Customer name and email */}
                    <div className="hidden sm:block">
                        <p
                            className="
                                text-sm font-semibold
                                text-slate-800
                            "
                        >
                            {profile?.fullName}
                        </p>

                        <p className="text-xs text-slate-500">
                            {profile?.email}
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
}