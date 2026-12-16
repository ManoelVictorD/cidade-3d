import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    port: 5173,
    strictPort: true,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    testTimeout: 30000,
    hookTimeout: 30000,
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/lib/**"],
      exclude: [],
      // Medido 16/12/2026 (onda 5): 95.28/92.22/92.98/96.85 (statements/branches/functions/lines).
      thresholds: { statements: 95, branches: 92, functions: 92, lines: 96 },
    },
  },
});
