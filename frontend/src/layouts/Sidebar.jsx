import {
    LayoutDashboard,
    Sparkles,
    FilePlus,
    Wallet,
    Search,
    LogOut,
    X,
} from "lucide-react";

import {
    NavLink,
    useNavigate,
} from "react-router-dom";

import BrandLogo from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";

// Navigation corresponding to functional requirements FR1–FR5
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

// Responsive application navigation
export default function Sidebar({
    isOpen = false,
    onClose,
}) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    // End the current customer session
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
                        bg-slate-950/50
                        lg:hidden
                    "
                    onClick={onClose}
                    aria-label="Close navigation"
                />
            )}

            {/* Main sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    flex w-[270px] flex-col
                    bg-[#0B213B] text-white
                    transition-transform duration-300
                    lg:translate-x-0
                    ${isOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                    }
                `}
            >
                {/* Application branding */}
                <div
                    className="
                        flex items-center justify-between
                        border-b border-white/10
                        px-5 py-7
                    "
                >
                    <BrandLogo variant="dark" />

                    <button
                        type="button"
                        className="
                            rounded-lg p-1
                            text-slate-300
                            hover:bg-white/10
                            lg:hidden
                        "
                        onClick={onClose}
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Functional requirement navigation */}
                <nav
                    className="
                        flex-1 overflow-y-auto
                        px-4 py-7
                    "
                    aria-label="Main navigation"
                >
                    <p
                        className="
                            mb-4 px-3 text-[11px]
                            font-semibold tracking-widest
                            text-slate-400
                        "
                    >
                        CUSTOMER PORTAL
                    </p>

                    <div className="space-y-2">
                        {NAVIGATION_ITEMS.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `
                                            flex items-center gap-3
                                            rounded-xl px-3 py-3.5
                                            text-sm font-medium
                                            transition-colors
                                            ${isActive
                                                ? "bg-teal-700 text-white shadow-md"
                                                : "text-slate-300 hover:bg-white/10 hover:text-white"
                                            }
                                        `
                                    }
                                >
                                    <Icon
                                        size={20}
                                        strokeWidth={1.8}
                                        className="shrink-0"
                                        aria-hidden="true"
                                    />

                                    <span>{item.label}</span>
                                </NavLink>
                            );
                        })}
                    </div>
                </nav>

                {/* Customer logout */}
                <div
                    className="
                        border-t border-white/10
                        p-4
                    "
                >
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="
                            flex w-full items-center gap-3
                            rounded-xl px-3 py-3.5
                            text-sm font-medium
                            text-slate-300
                            transition-colors
                            hover:bg-white/10
                            hover:text-white
                        "
                    >
                        <LogOut
                            size={20}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        Logout
                    </button>
                </div>
            </aside>
        </>
    );
}