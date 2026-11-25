import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { Toaster } from "sonner";
import { MotionConfig } from "motion/react";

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

// Global application styles
import "./style.css";

// HealthDekho application routing
function App() {
    return (
        <MotionConfig reducedMotion="user">
            <BrowserRouter>
                <AuthProvider>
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

                        {/* Redirect unsupported routes */}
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

                    {/* Global success and error notifications */}
                    <Toaster
                        position="top-right"
                        richColors
                        closeButton
                        duration={4000}
                    />
                </AuthProvider>
            </BrowserRouter>
        </MotionConfig>
    );
}

// Initialize the React application
const root = createRoot(
    document.getElementById("root")
);

root.render(
    <StrictMode>
        <App />
    </StrictMode>
);