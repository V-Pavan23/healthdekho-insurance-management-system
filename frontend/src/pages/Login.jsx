import {
    useState,
    useEffect,
} from "react";

import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    ShieldPlus,
    Sparkles,
    Wallet,
    ArrowRight,
    AlertCircle,
} from "lucide-react";

import BrandLogo from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";

// Existing application capabilities
const FEATURES = [
    {
        icon: ShieldCheck,
        label: "Secure customer access",
    },
    {
        icon: Sparkles,
        label: "AI-powered insurance recommendations",
    },
    {
        icon: Wallet,
        label: "Premium payment management",
    },
];

// Customer authentication page - FR1
export default function Login() {
    const navigate = useNavigate();

    const {
        login,
        loading,
        error,
        isAuthenticated,
    } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Redirect authenticated customers to their dashboard
    useEffect(() => {
        if (isAuthenticated) {
            navigate("/dashboard", {
                replace: true,
            });
        }
    }, [isAuthenticated, navigate]);

    // Submit customer credentials to the backend
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) {
            return;
        }

        const success = await login(email, password);

        if (success) {
            setPassword("");

            navigate("/dashboard", {
                replace: true,
            });
        }
    };

    return (
        <div className="grid min-h-screen lg:grid-cols-2">

            {/* =====================================
                LEFT PANEL - APPLICATION BRANDING
                ===================================== */}

            <section
                className="
                    relative hidden min-h-screen
                    flex-col justify-between
                    overflow-hidden
                    bg-[#0B213B] p-12
                    lg:flex xl:p-16
                "
            >
                {/* Decorative background elements */}
                <div
                    className="
                        pointer-events-none absolute
                        -right-40 -top-40
                        h-[500px] w-[500px]
                        rounded-full bg-teal-500/10
                        blur-3xl
                    "
                    aria-hidden="true"
                />

                <div
                    className="
                        pointer-events-none absolute
                        -bottom-40 -left-40
                        h-[500px] w-[500px]
                        rounded-full bg-indigo-500/10
                        blur-3xl
                    "
                    aria-hidden="true"
                />

                {/* HealthDekho brand */}
                <div className="relative z-10">
                    <BrandLogo variant="dark" />
                </div>

                {/* Application introduction */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="relative z-10 my-12"
                >
                    <div
                        className="
                            mb-8 inline-flex items-center
                            gap-2 rounded-full
                            border border-teal-400/20
                            bg-teal-400/10
                            px-4 py-2
                            text-xs font-medium
                            text-teal-300
                        "
                    >
                        <ShieldCheck size={15} />

                        Insurance Management System
                    </div>

                    <h2
                        className="
                            max-w-xl text-4xl
                            font-bold leading-tight
                            tracking-tight text-white
                            xl:text-5xl
                        "
                    >
                        Protect today.

                        <span className="block text-teal-300">
                            Secure tomorrow.
                        </span>
                    </h2>

                    <p
                        className="
                            mt-6 max-w-lg text-base
                            leading-relaxed text-slate-300
                        "
                    >
                        Manage your insurance policies,
                        explore personalized recommendations
                        and track premium payments in one place.
                    </p>

                    {/* Decorative insurance illustration */}
                    <div
                        className="
                            relative my-10 flex
                            h-48 items-center justify-center
                        "
                        aria-hidden="true"
                    >
                        <div
                            className="
                                absolute h-48 w-48
                                rounded-full
                                border border-teal-400/10
                            "
                        />

                        <div
                            className="
                                absolute h-40 w-40
                                rounded-full
                                border border-teal-400/20
                            "
                        />

                        <div
                            className="
                                flex h-32 w-32
                                items-center justify-center
                                rounded-3xl
                                border border-teal-400/20
                                bg-teal-400/10
                            "
                        >
                            <ShieldPlus
                                size={78}
                                strokeWidth={1.3}
                                className="text-teal-300"
                            />
                        </div>
                    </div>

                    {/* Existing functional capabilities */}
                    <div className="space-y-4">
                        {FEATURES.map((feature) => {
                            const Icon = feature.icon;

                            return (
                                <div
                                    key={feature.label}
                                    className="
                                        flex items-center
                                        gap-3 text-slate-200
                                    "
                                >
                                    <div
                                        className="
                                            flex h-10 w-10
                                            items-center
                                            justify-center
                                            rounded-xl
                                            bg-white/5
                                        "
                                    >
                                        <Icon
                                            size={20}
                                            className="text-teal-300"
                                        />
                                    </div>

                                    <span className="text-sm">
                                        {feature.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                <p className="relative z-10 text-xs text-slate-400">
                    HealthDekho — Insurance Management System
                </p>
            </section>

            {/* =====================================
                RIGHT PANEL - CUSTOMER LOGIN FORM
                ===================================== */}

            <section
                className="
                    flex min-h-screen items-center
                    justify-center bg-white
                    px-6 py-12 sm:px-12
                "
            >
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full max-w-[420px]"
                >
                    {/* Mobile branding */}
                    <div className="mb-10 lg:hidden">
                        <BrandLogo />
                    </div>

                    {/* Login heading */}
                    <div className="mb-8">
                        <div
                            className="
                                mb-5 flex h-14 w-14
                                items-center justify-center
                                rounded-2xl bg-teal-50
                            "
                        >
                            <LockKeyhole
                                size={26}
                                className="text-teal-700"
                            />
                        </div>

                        <h1
                            className="
                                text-3xl font-bold
                                tracking-tight
                                text-[#0B213B]
                            "
                        >
                            Welcome back
                        </h1>

                        <p className="mt-2 text-slate-500">
                            Sign in to your customer account.
                        </p>
                    </div>

                    {/* Authentication error */}
                    {error && (
                        <div
                            className="alert alert-error mb-6"
                            role="alert"
                        >
                            <AlertCircle
                                size={19}
                                className="shrink-0"
                            />

                            <span>{error}</span>
                        </div>
                    )}

                    {/* Customer credentials */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >
                        {/* Email address */}
                        <div className="form-group">
                            <label
                                htmlFor="email"
                                className="form-label"
                            >
                                Email address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={19}
                                    className="
                                        pointer-events-none
                                        absolute left-3.5
                                        top-1/2
                                        -translate-y-1/2
                                        text-slate-400
                                    "
                                />

                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    placeholder="Enter your email"
                                    autoComplete="username"
                                    className="form-control !pl-11"
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="form-group">
                            <label
                                htmlFor="password"
                                className="form-label"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={19}
                                    className="
                                        pointer-events-none
                                        absolute left-3.5
                                        top-1/2
                                        -translate-y-1/2
                                        text-slate-400
                                    "
                                />

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    className="
                                        form-control
                                        !pl-11 !pr-12
                                    "
                                    disabled={loading}
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(
                                            (previous) => !previous
                                        )
                                    }
                                    className="
                                        absolute right-3.5
                                        top-1/2
                                        -translate-y-1/2
                                        text-slate-400
                                        hover:text-slate-700
                                    "
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Authentication submit button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="
                                btn btn-primary btn-full
                                !min-h-[50px]
                            "
                        >
                            {loading ? (
                                <>
                                    <span
                                        className="spinner"
                                        aria-hidden="true"
                                    />

                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign in

                                    <ArrowRight size={19} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Authentication information */}
                    <div
                        className="
                            mt-8 flex items-center
                            justify-center gap-2
                            border-t border-slate-200
                            pt-6 text-xs text-slate-500
                        "
                    >
                        <ShieldCheck size={16} />

                        Authenticated customer access
                    </div>
                </motion.div>
            </section>
        </div>
    );
}