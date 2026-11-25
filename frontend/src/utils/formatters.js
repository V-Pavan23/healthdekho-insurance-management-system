// Premium frequency expressed in months
export const PREMIUM_FREQUENCY_MONTHS = Object.freeze({
    MONTHLY: 1,
    QUARTERLY: 3,
    HALF_YEARLY: 6,
    YEARLY: 12,
});

// Format monetary values using Indian currency conventions
export function formatCurrency(amount = 0) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(amount));
}

// Convert a date into local ISO format
export function toISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Return today's date for date input fields
export function getToday() {
    return toISODate(new Date());
}

// Format dates for customer-facing screens
export function formatDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(`${value.slice(0, 10)}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

// Generate customer initials for profile avatars
export function getInitials(fullName = "") {
    return fullName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((name) => name.charAt(0).toUpperCase())
        .join("");
}

// Convert backend status values into readable labels
// Convert backend status values into readable labels
export function formatStatus(status = "") {
    if (!status) {
        return "—";
    }

    const normalizedStatus = String(status).trim().toUpperCase();

    // Preserve standard payment method abbreviations
    if (normalizedStatus === "UPI") {
        return "UPI";
    }

    // Convert remaining values into readable title case
    return normalizedStatus
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

// Calculate total premium payable for a selected product
export function calculateTotalPremium(product) {
    if (!product) {
        return 0;
    }

    const frequencyMonths =
        PREMIUM_FREQUENCY_MONTHS[product.premiumFrequency];

    if (!frequencyMonths) {
        return 0;
    }

    const totalInstallments =
        Number(product.termMonths) / frequencyMonths;

    return Number(product.premiumAmount) * totalInstallments;
}

// Calculate the policy maturity date
export function calculateMaturityDate(startDate, termMonths) {
    if (!startDate || !termMonths) {
        return "";
    }

    const [year, month, day] = startDate.split("-").map(Number);

    const targetMonth = month - 1 + Number(termMonths);

    const lastDay = new Date(
        year,
        targetMonth + 1,
        0
    ).getDate();

    const maturityDate = new Date(
        year,
        targetMonth,
        Math.min(day, lastDay)
    );

    maturityDate.setDate(maturityDate.getDate() - 1);

    return toISODate(maturityDate);
}

// Calculate payment completion percentage
export function calculateProgress(paid, total) {
    const totalAmount = Number(total);

    if (totalAmount <= 0) {
        return 0;
    }

    const percentage = (Number(paid) / totalAmount) * 100;

    return Math.min(100, Math.max(0, percentage));
}