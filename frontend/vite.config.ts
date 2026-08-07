import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1200,
  },
  server: {
    proxy: {
      // `vercel dev` serves the Python API on :3000; run it alongside
      // `npm run dev` so /api requests reach the FastAPI backend.
      "/api": "http://localhost:3000",
    },
  },
});
