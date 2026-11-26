import { useState } from "react";

import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";

import { MotionConfig } from "motion/react";

import Sidebar from "./Sidebar";
import Header from "./Header";

import { useAuth } from "../context/AuthContext";


/* =========================================================
   PREMIUM AUTHENTICATED APPLICATION LAYOUT
   Shared application structure for functional requirements
   FR1–FR5
   ========================================================= */

export default function AppLayout() {
    const { isAuthenticated } = useAuth();

    const location = useLocation();

    const [isSidebarOpen, setIsSidebarOpen] =
        useState(false);


    // Prevent unauthenticated access to customer pages.
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }


    // Open the navigation menu on smaller screens.
    const handleOpenSidebar = () => {
        setIsSidebarOpen(true);
    };


    // Close the mobile navigation menu.
    const handleCloseSidebar = () => {
        setIsSidebarOpen(false);
    };


    return (
        <MotionConfig reducedMotion="user">

            {/* Main application shell */}
            <div
                className="
                    relative isolate
                    min-h-screen
                    bg-[#F4F7FC]
                "
            >

                {/* Decorative application background */}
                <div
                    className="
                        pointer-events-none
                        fixed inset-0 -z-10
                        overflow-hidden
                    "
                    aria-hidden="true"
                >
                    {/* Soft teal background lighting */}
                    <div
                        className="
                            absolute -right-40 -top-40
                            h-[480px] w-[480px]
                            rounded-full
                            bg-teal-100/40
                            blur-[120px]
                        "
                    />

                    {/* Soft indigo background lighting */}
                    <div
                        className="
                            absolute -bottom-48
                            left-[25%]
                            h-[500px] w-[500px]
                            rounded-full
                            bg-indigo-100/30
                            blur-[140px]
                        "
                    />
                </div>


                {/* Shared application navigation */}
                <Sidebar
                    isOpen={isSidebarOpen}
                    onClose={handleCloseSidebar}
                />


                {/* Main application workspace */}
                <div
                    className="
                        relative flex
                        min-h-screen min-w-0
                        flex-col
                        lg:pl-[270px]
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
                            mx-auto w-full
                            min-w-0 max-w-[1600px]
                            flex-1
                            px-4 py-6
                            sm:px-6 sm:py-7
                            lg:px-8 lg:py-8
                            xl:px-10
                        "
                    >

                        {/* Page transition container */}
                        <div
                            key={location.pathname}
                            className="
                                animate-page-enter
                                min-w-0 w-full
                            "
                        >
                            <Outlet />
                        </div>

                    </main>

                </div>

            </div>

        </MotionConfig>
    );
}