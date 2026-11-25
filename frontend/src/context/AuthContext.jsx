import {
    createContext,
    useContext,
    useState,
    useCallback,
} from "react";

import api, {
    setAuthentication,
    clearAuthentication,
    getErrorMessage,
} from "../services/api";

// Shared authentication context
const AuthContext = createContext(null);

// Authentication provider for the entire application
export function AuthProvider({ children }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Authenticate the customer using Spring Security
    const login = async (email, password) => {
        setLoading(true);
        setError("");

        try {
            setAuthentication(email.trim(), password);

            const response = await api.get("/profile");

            setProfile(response.data);

            return true;
        } catch (requestError) {
            clearAuthentication();
            setProfile(null);
            setError(getErrorMessage(requestError));

            return false;
        } finally {
            setLoading(false);
        }
    };

    // Clear customer information and authentication
    const logout = useCallback(() => {
        clearAuthentication();
        setProfile(null);
        setError("");
        setLoading(false);
    }, []);

    // Retrieve the latest customer profile
    const refreshProfile = async () => {
        try {
            const response = await api.get("/profile");

            setProfile(response.data);

            return response.data;
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                logout();
            }

            throw requestError;
        }
    };

    // Shared authentication state and operations
    const contextValue = {
        profile,
        loading,
        error,
        isAuthenticated: Boolean(profile),
        login,
        logout,
        refreshProfile,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook for accessing authentication state
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used within an AuthProvider."
        );
    }

    return context;
}