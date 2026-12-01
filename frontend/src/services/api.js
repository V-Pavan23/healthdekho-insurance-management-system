import axios from "axios";

// Centralized Axios configuration
const api = axios.create({
    baseURL: "/api",
    timeout: 60000,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
    },
});

// Configure authentication for the current customer
export function setAuthentication(email, password) {
    api.defaults.headers.common.Authorization =
        `Basic ${btoa(`${email}:${password}`)}`;
}

// Remove authentication when the customer logs out
export function clearAuthentication() {
    delete api.defaults.headers.common.Authorization;
}

// Convert API errors into user-friendly messages
export function getErrorMessage(error) {
    if (error.response?.status === 401) {
        return "Invalid credentials or authentication required.";
    }

    if (error.code === "ECONNABORTED") {
        return "The request timed out. Please try again.";
    }

    if (!error.response) {
        return "Unable to connect to the server. Please try again.";
    }

    return (
        error.response.data?.message ||
        "Something went wrong. Please try again."
    );
}

export default api;