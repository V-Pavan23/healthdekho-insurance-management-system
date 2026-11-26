import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { Toaster } from "sonner";
import { MotionConfig } from "motion/react";

import {
    CheckCircle2,
    AlertCircle,
    Info,
    AlertTriangle,
    LoaderCircle,
    X,
} from "lucide-react";

// Authentication context
import { AuthProvider } from "./context/AuthContext";

// Shared application layout
import AppLayout from "./layouts/AppLayout";

// Functional requirement pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Recommendations from "./pages/Recommendations";
import Registration from "./pages/Registration";
import Payments from "./pages/Payments";
import PolicySearch from "./pages/PolicySearch";

// Global application design system
import "./style.css";


/* =========================================================
   GLOBAL PREMIUM TOAST CONFIGURATION
   ========================================================= */

const TOAST_OPTIONS = {
    classNames: {
        toast: `
            !flex
            !items-start
            !gap-3
            !rounded-2xl
            !border
            !border-slate-200
            !bg-white
            !p-4
            !text-slate-800
            !shadow-xl
            !shadow-slate-900/10
        `,

        title: `
            !text-[13px]
            !font-semibold
            !leading-relaxed
            !tracking-tight
        `,

        description: `
            !mt-1
            !text-xs
            !leading-relaxed
            !text-slate-500
        `,

        success: `
            !border-emerald-200
            !bg-emerald-50
            !text-emerald-800
        `,

        error: `
            !border-red-200
            !bg-red-50
            !text-red-800
        `,

        warning: `
            !border-amber-200
            !bg-amber-50
            !text-amber-800
        `,

        info: `
            !border-blue-200
            !bg-blue-50
            !text-blue-800
        `,

        loading: `
            !border-teal-200
            !bg-white
            !text-teal-800
        `,

        closeButton: `
            !border-slate-200
            !bg-white
            !text-slate-500
            !shadow-sm
            hover:!bg-slate-100
            hover:!text-slate-800
        `,

        actionButton: `
            !rounded-lg
            !bg-teal-700
            !px-3
            !py-2
            !text-xs
            !font-semibold
            !text-white
        `,

        cancelButton: `
            !rounded-lg
            !bg-slate-100
            !px-3
            !py-2
            !text-xs
            !font-semibold
            !text-slate-700
        `,

        icon: `
            !mt-0.5
            !shrink-0
        `,
    },
};


/* =========================================================
   GLOBAL APPLICATION FEEDBACK
   ========================================================= */

function ApplicationToaster() {
    return (
        <Toaster
            position="top-right"
            theme="light"
            richColors
            closeButton
            duration={4000}
            visibleToasts={3}
            gap={12}
            offset={{
                top: 24,
                right: 24,
            }}
            mobileOffset={{
                top: 16,
                left: 16,
                right: 16,
            }}
            toastOptions={TOAST_OPTIONS}
            icons={{
                success: (
                    <CheckCircle2
                        size={20}
                        strokeWidth={2}
                        className="text-emerald-600"
                        aria-hidden="true"
                    />
                ),

                error: (
                    <AlertCircle
                        size={20}
                        strokeWidth={2}
                        className="text-red-600"
                        aria-hidden="true"
                    />
                ),

                warning: (
                    <AlertTriangle
                        size={20}
                        strokeWidth={2}
                        className="text-amber-600"
                        aria-hidden="true"
                    />
                ),

                info: (
                    <Info
                        size={20}
                        strokeWidth={2}
                        className="text-blue-600"
                        aria-hidden="true"
                    />
                ),

                loading: (
                    <LoaderCircle
                        size={20}
                        strokeWidth={2}
                        className="
                            animate-spin
                            text-teal-600
                            motion-reduce:animate-none
                        "
                        aria-hidden="true"
                    />
                ),

                close: (
                    <X
                        size={14}
                        strokeWidth={2}
                        aria-hidden="true"
                    />
                ),
            }}
        />
    );
}


/* =========================================================
   HEALTHDEKHO APPLICATION ROUTING
   ========================================================= */

function AppRoutes() {
    return (
        <Routes>

            {/* Public authentication route */}
            <Route
                path="/login"
                element={<Login />}
            />


            {/* Default application route */}
            <Route
                path="/"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />


            {/* Protected customer routes */}
            <Route element={<AppLayout />}>

                {/* FR1 - Customer Dashboard */}
                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />


                {/* FR2 - AI Recommendations */}
                <Route
                    path="/recommendations"
                    element={<Recommendations />}
                />


                {/* FR3 - Policy Registration */}
                <Route
                    path="/registration"
                    element={<Registration />}
                />


                {/* FR4 - Premium Payments */}
                <Route
                    path="/payments"
                    element={<Payments />}
                />


                {/* FR5 - Policy Search */}
                <Route
                    path="/search"
                    element={<PolicySearch />}
                />

            </Route>


            {/* Redirect unsupported application routes */}
            <Route
                path="*"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />

        </Routes>
    );
}


/* =========================================================
   ROOT APPLICATION COMPONENT
   ========================================================= */

function App() {
    return (
        <MotionConfig reducedMotion="user">

            <BrowserRouter>

                <AuthProvider>

                    {/* Application navigation and protected pages */}
                    <AppRoutes />

                    {/* Consistent global application feedback */}
                    <ApplicationToaster />

                </AuthProvider>

            </BrowserRouter>

        </MotionConfig>
    );
}


/* =========================================================
   REACT APPLICATION INITIALIZATION
   ========================================================= */

const rootElement = document.getElementById("root");

const root = createRoot(rootElement);

root.render(
    <StrictMode>
        <App />
    </StrictMode>
);


