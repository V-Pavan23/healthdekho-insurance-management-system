import { useState } from "react";

import {
    Navigate,
    Outlet,
} from "react-router-dom";

import { MotionConfig } from "motion/react";

import Sidebar from "./Sidebar";
import Header from "./Header";

import { useAuth } from "../context/AuthContext";

// Shared layout for authenticated customer pages
export default function AppLayout() {
    const { isAuthenticated } = useAuth();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Prevent unauthenticated access to customer pages
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    // Open the navigation menu on smaller screens
    const handleOpenSidebar = () => {
        setIsSidebarOpen(true);
    };

    // Close the mobile navigation menu
    const handleCloseSidebar = () => {
        setIsSidebarOpen(false);
    };

    return (
        <MotionConfig reducedMotion="user">
            <div className="min-h-screen bg-[#F4F7FB]">
                {/* Application navigation */}
                <Sidebar
                    isOpen={isSidebarOpen}
                    onClose={handleCloseSidebar}
                />

                {/* Main application content */}
                <div
                    className="
                        flex min-h-screen min-w-0
                        flex-col lg:pl-[270px]
                    "
                >
                    {/* Shared application header */}
                    <Header
                        onMenuClick={handleOpenSidebar}
                    />

                    {/* Current functional requirement page */}
                    <main
                        id="main-content"
                        className="
                            mx-auto w-full max-w-[1600px]
                            flex-1 px-4 py-6
                            sm:px-6 lg:px-8 lg:py-8
                        "
                    >
                        <Outlet />
                    </main>
                </div>
            </div>
        </MotionConfig>
    );
}