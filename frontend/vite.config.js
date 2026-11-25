import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// HealthDekho frontend configuration
export default defineConfig({

    // Tailwind CSS integration
    plugins: [
        tailwindcss(),
    ],

    // Enable modern React JSX transformation
    esbuild: {
        jsx: "automatic",
    },

    // Frontend development server configuration
    server: {
        port: 5173,

        // Forward API requests to Spring Boot
        proxy: {
            "/api": {
                target: "http://localhost:8081",
                changeOrigin: true,
            },
        },
    },
});