/* global process */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Supports deploying under /admin/ (https://api.madibooking.com/admin) or root /
export default defineConfig({
    base: process.env.VITE_BASE_PATH || "/admin/",
    plugins: [react()],
});
