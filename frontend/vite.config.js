import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Shared .env lives at the project root (one level up).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, "..", "");
  const api = env.VITE_API_URL || `http://localhost:${env.PORT || 3000}`;
  return {
    plugins: [react()],
    envDir: "..",
    server: { port: 5173, proxy: { "/api": api } },
  };
});
