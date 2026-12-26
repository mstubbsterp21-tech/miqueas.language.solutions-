import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

// This build includes only the synthetic design-review entry, never the live
// portal router or its authentication. No production environment variables
// are exposed, and a restrictive CSP disables all API requests.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: false,
  envPrefix: "MLS_REVIEW_ONLY_",
  resolve: { alias: { "@clerk/clerk-react": resolve("tests/fixtures/portal-clerk-stub.jsx") } },
  build: { outDir: "dist", emptyOutDir: true },
});
