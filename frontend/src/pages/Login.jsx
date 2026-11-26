import {
    useState,
    useEffect,
} from "react";

import { useNavigate } from "react-router-dom";

import {
    motion,
    useReducedMotion,
} from "motion/react";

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


/* =========================================================
   EXISTING HEALTHDEKHO APPLICATION CAPABILITIES
   ========================================================= */

const FEATURES = [
    {
        icon: ShieldCheck,
        label: "Secure customer access",
        color: "text-teal-300",
        background: "bg-teal-400/10",
    },
    {
        icon: Sparkles,
        label: "AI-powered insurance recommendations",
        color: "text-indigo-300",
        background: "bg-indigo-400/10",
    },
    {
        icon: Wallet,
        label: "Premium payment management",
        color: "text-emerald-300",
        background: "bg-emerald-400/10",
    },
];


/* =========================================================
   DECORATIVE INSURANCE ILLUSTRATION
   ========================================================= */

function InsuranceIllustration() {
    return (
        <div
            className="
                relative mx-auto my-8
                flex h-[200px] w-[240px]
                items-center justify-center
            "
            aria-hidden="true"
        >

            {/* Ambient background lighting */}
            <div
                className="
                    absolute h-44 w-44
                    rounded-full
                    bg-teal-400/15
                    blur-3xl
                "
            />

            {/* Outer decorative orbit */}
            <div
                className="
                    absolute h-[196px] w-[196px]
                    rounded-full
                    border border-teal-300/10
                "
            />

            {/* Middle decorative orbit */}
            <div
                className="
                    absolute h-[164px] w-[164px]
                    rounded-full
                    border border-dashed
                    border-teal-300/25
                "
            />

            {/* Inner decorative orbit */}
            <div
                className="
                    absolute h-[136px] w-[136px]
                    rounded-full
                    border border-teal-300/20
                "
            />

            {/* Main insurance symbol */}
            <div
                className="
                    relative flex h-[112px] w-[112px]
                    items-center justify-center
                    overflow-hidden
                    rounded-[30px]
                    border border-teal-300/30
                    bg-gradient-to-br
                    from-teal-400/25
                    to-teal-700/10
                    shadow-[0_0_60px_rgba(45,212,191,0.12)]
                    backdrop-blur-md
                "
            >
                <div
                    className="
                        absolute -right-8 -top-8
                        h-24 w-24 rounded-full
                        bg-white/5
                    "
                />

                <ShieldPlus
                    size={72}
                    strokeWidth={1.3}
                    className="
                        relative text-teal-200
                        drop-shadow-lg
                    "
                />
            </div>

            {/* Decorative orbit points */}
            <span
                className="
                    absolute left-7 top-10
                    h-2 w-2 rounded-full
                    bg-teal-300
                    shadow-[0_0_15px_rgba(94,234,212,0.7)]
                "
            />

            <span
                className="
                    absolute bottom-8 right-8
                    h-2.5 w-2.5 rounded-full
                    bg-indigo-300
                    shadow-[0_0_15px_rgba(165,180,252,0.7)]
                "
            />

            <span
                className="
                    absolute right-5 top-16
                    h-1.5 w-1.5 rounded-full
                    bg-emerald-300
                "
            />

        </div>
    );
}


/* =========================================================
   CUSTOMER AUTHENTICATION PAGE — FR1
   ========================================================= */

export default function Login() {
    const navigate = useNavigate();

    const prefersReducedMotion = useReducedMotion();

    const {
        login,
        loading,
        error,
        isAuthenticated,
    } = useAuth();


    // Customer credential state.
    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);


    // Redirect authenticated customers to their dashboard.
    useEffect(() => {
        if (isAuthenticated) {
            navigate("/dashboard", {
                replace: true,
            });
        }
    }, [isAuthenticated, navigate]);


    // Submit customer credentials to the backend.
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
        <div
            className="
                grid min-h-screen
                lg:grid-cols-[1.05fr_1fr]
            "
        >

            {/* =============================================
                LEFT PANEL — PREMIUM APPLICATION BRANDING
                ============================================= */}

            <section
                className="
                    relative isolate hidden
                    min-h-screen flex-col
                    justify-between overflow-hidden
                    bg-gradient-to-br
                    from-[#0B172A]
                    via-[#102A43]
                    to-[#0B172A]
                    px-10 py-9
                    lg:flex xl:px-16 xl:py-12
                "
            >

                {/* Decorative grid background */}
                <div
                    className="
                        pointer-events-none
                        absolute inset-0 -z-10
                        opacity-[0.045]
                    "
                    style={{
                        backgroundImage:
                            "linear-gradient(white 1px, transparent 1px), " +
                            "linear-gradient(90deg, white 1px, transparent 1px)",

                        backgroundSize: "48px 48px",
                    }}
                    aria-hidden="true"
                />

                {/* Upper teal background lighting */}
                <div
                    className="
                        pointer-events-none
                        absolute -right-40 -top-40 -z-10
                        h-[520px] w-[520px]
                        rounded-full bg-teal-500/15
                        blur-[110px]
                    "
                    aria-hidden="true"
                />

                {/* Lower indigo background lighting */}
                <div
                    className="
                        pointer-events-none
                        absolute -bottom-40 -left-40 -z-10
                        h-[500px] w-[500px]
                        rounded-full bg-indigo-500/15
                        blur-[110px]
                    "
                    aria-hidden="true"
                />


                {/* Application brand */}
                <div className="relative">
                    <BrandLogo variant="dark" />
                </div>


                {/* Application introduction */}
                <motion.div
                    initial={
                        prefersReducedMotion
                            ? false
                            : { opacity: 0, y: 20 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: prefersReducedMotion
                            ? 0
                            : 0.6,
                    }}
                    className="
                        relative mx-auto my-10
                        w-full max-w-[560px]
                    "
                >

                    {/* Application identity */}
                    <div
                        className="
                            mb-7 inline-flex items-center
                            gap-2.5 rounded-full
                            border border-teal-300/20
                            bg-teal-400/[0.08]
                            px-4 py-2
                            text-[11px] font-semibold
                            tracking-wide text-teal-200
                        "
                    >
                        <ShieldCheck
                            size={16}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        Insurance Management System
                    </div>


                    {/* Main application headline */}
                    <h2
                        className="
                            !text-white
                            text-[40px] font-bold
                            leading-[1.15]
                            tracking-[-1.8px]
                            xl:text-[52px]
                        "
                    >
                        Protect today.

                        <span
                            className="
                                mt-1 block
                                bg-gradient-to-r
                                from-teal-200
                                via-teal-300
                                to-emerald-300
                                bg-clip-text
                                text-transparent
                            "
                        >
                            Secure tomorrow.
                        </span>
                    </h2>


                    {/* Existing application description */}
                    <p
                        className="
                            mt-5 max-w-[470px]
                            text-[15px]
                            leading-[1.85]
                            text-slate-300
                        "
                    >
                        Manage your insurance policies,
                        explore personalized recommendations
                        and track premium payments in one place.
                    </p>


                    {/* Decorative insurance illustration */}
                    <InsuranceIllustration />


                    {/* Existing functional capabilities */}
                    <div className="space-y-3">
                        {FEATURES.map((feature) => {
                            const Icon = feature.icon;

                            return (
                                <div
                                    key={feature.label}
                                    className="
                                        flex items-center gap-3.5
                                        rounded-xl
                                        border border-white/[0.07]
                                        bg-white/[0.035]
                                        px-3.5 py-3
                                        backdrop-blur-sm
                                        transition-colors
                                        duration-200
                                        hover:bg-white/[0.07]
                                    "
                                >
                                    {/* Feature icon */}
                                    <div
                                        className={`
                                            flex h-10 w-10
                                            shrink-0 items-center
                                            justify-center
                                            rounded-xl
                                            ${feature.background}
                                            ${feature.color}
                                        `}
                                    >
                                        <Icon
                                            size={20}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    </div>

                                    {/* Feature description */}
                                    <span
                                        className="
                                            text-[13px]
                                            font-medium
                                            text-slate-200
                                        "
                                    >
                                        {feature.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                </motion.div>


                {/* Application footer */}
                <div
                    className="
                        relative border-t
                        border-white/10 pt-5
                    "
                >
                    <p
                        className="
                            text-[11px]
                            tracking-wide
                            text-slate-400
                        "
                    >
                        HealthDekho — Insurance Management System
                    </p>
                </div>

            </section>


            {/* =============================================
                RIGHT PANEL — CUSTOMER LOGIN FORM
                ============================================= */}

            <section
                className="
                    relative isolate flex
                    min-h-screen items-center
                    justify-center overflow-hidden
                    bg-[#F4F7FC]
                    px-4 py-10
                    sm:px-10 sm:py-12
                    xl:px-16
                "
            >

                {/* Decorative background lighting */}
                <div
                    className="
                        pointer-events-none
                        absolute -right-32 -top-32 -z-10
                        h-96 w-96 rounded-full
                        bg-teal-100/50
                        blur-[100px]
                    "
                    aria-hidden="true"
                />

                <div
                    className="
                        pointer-events-none
                        absolute -bottom-32 -left-32 -z-10
                        h-96 w-96 rounded-full
                        bg-indigo-100/40
                        blur-[100px]
                    "
                    aria-hidden="true"
                />


                {/* Login content container */}
                <motion.div
                    initial={
                        prefersReducedMotion
                            ? false
                            : { opacity: 0, y: 16 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: prefersReducedMotion
                            ? 0
                            : 0.45,
                    }}
                    className="relative w-full max-w-[480px]"
                >

                    {/* Mobile application branding */}
                    <div className="mb-8 lg:hidden">
                        <BrandLogo />
                    </div>


                    {/* Premium login card */}
                    <div
                        className="
                            rounded-[28px]
                            border border-white
                            bg-white/95
                            p-6
                            shadow-[0_20px_70px_rgba(15,23,42,0.08)]
                            backdrop-blur-xl
                            sm:p-10
                        "
                    >

                        {/* Login heading */}
                        <div className="mb-8">

                            {/* Authentication symbol */}
                            <div
                                className="
                                    mb-6 flex h-16 w-16
                                    items-center justify-center
                                    rounded-[20px]
                                    border border-teal-100
                                    bg-gradient-to-br
                                    from-teal-50
                                    to-teal-100
                                    text-teal-700
                                    shadow-sm
                                "
                            >
                                <LockKeyhole
                                    size={29}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />
                            </div>

                            <h1
                                className="
                                    text-[32px]
                                    font-bold
                                    leading-tight
                                    tracking-[-1.2px]
                                    text-[#0B172A]
                                "
                            >
                                Welcome back
                            </h1>

                            <p
                                className="
                                    mt-2.5 text-sm
                                    leading-relaxed
                                    text-slate-500
                                "
                            >
                                Sign in to your customer account.
                            </p>

                        </div>


                        {/* Authentication error message */}
                        {error && (
                            <div
                                className="
                                    alert alert-error mb-6
                                "
                                role="alert"
                            >
                                <AlertCircle
                                    size={19}
                                    className="shrink-0"
                                    aria-hidden="true"
                                />

                                <span>{error}</span>
                            </div>
                        )}


                        {/* Customer credentials form */}
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6"
                            aria-busy={loading}
                        >

                            {/* Customer email address */}
                            <div className="form-group">

                                <label
                                    htmlFor="email"
                                    className="form-label"
                                >
                                    Email address
                                </label>

                                <div className="group relative">

                                    <Mail
                                        size={19}
                                        strokeWidth={1.8}
                                        className="
                                            pointer-events-none
                                            absolute left-4
                                            top-1/2
                                            -translate-y-1/2
                                            text-slate-400
                                            transition-colors
                                            group-focus-within:text-teal-600
                                        "
                                        aria-hidden="true"
                                    />

                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(event) =>
                                            setEmail(
                                                event.target.value
                                            )
                                        }
                                        placeholder="Enter your email"
                                        autoComplete="username"
                                        className="
                                            form-control
                                            !min-h-[54px]
                                            !rounded-xl
                                            !pl-12
                                        "
                                        disabled={loading}
                                        required
                                    />

                                </div>
                            </div>


                            {/* Customer password */}
                            <div className="form-group">

                                <label
                                    htmlFor="password"
                                    className="form-label"
                                >
                                    Password
                                </label>

                                <div className="group relative">

                                    <LockKeyhole
                                        size={19}
                                        strokeWidth={1.8}
                                        className="
                                            pointer-events-none
                                            absolute left-4
                                            top-1/2
                                            -translate-y-1/2
                                            text-slate-400
                                            transition-colors
                                            group-focus-within:text-teal-600
                                        "
                                        aria-hidden="true"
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
                                            setPassword(
                                                event.target.value
                                            )
                                        }
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        className="
                                            form-control
                                            !min-h-[54px]
                                            !rounded-xl
                                            !pl-12 !pr-14
                                        "
                                        disabled={loading}
                                        required
                                    />


                                    {/* Password visibility control */}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                (previous) => !previous
                                            )
                                        }
                                        className="
                                            absolute right-2.5
                                            top-1/2
                                            flex h-9 w-9
                                            -translate-y-1/2
                                            items-center
                                            justify-center
                                            rounded-lg
                                            text-slate-400
                                            transition-colors
                                            hover:bg-teal-50
                                            hover:text-teal-700
                                        "
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff
                                                size={19}
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Eye
                                                size={19}
                                                aria-hidden="true"
                                            />
                                        )}
                                    </button>

                                </div>
                            </div>


                            {/* Authentication submit button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="
                                    group btn btn-primary
                                    btn-full
                                    !min-h-[54px]
                                    !rounded-xl
                                    !text-sm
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

                                        <ArrowRight
                                            size={19}
                                            strokeWidth={1.8}
                                            className="
                                                transition-transform
                                                group-hover:translate-x-1
                                                motion-reduce:transition-none
                                            "
                                            aria-hidden="true"
                                        />
                                    </>
                                )}
                            </button>

                        </form>


                        {/* Authentication information */}
                        <div
                            className="
                                mt-8 flex items-center
                                justify-center gap-2
                                border-t border-slate-100
                                pt-6 text-[11px]
                                font-medium text-slate-500
                            "
                        >
                            <ShieldCheck
                                size={17}
                                strokeWidth={1.8}
                                className="text-teal-600"
                                aria-hidden="true"
                            />

                            Authenticated customer access
                        </div>

                    </div>

                </motion.div>

            </section>

        </div>
    );
}