import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

// A timezone west of UTC, so tests catch date-only strings being read as UTC midnight
// (which shows the previous day there). Set before any worker starts.
process.env.TZ = "America/New_York";

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: "happy-dom",
    include: ["tests/**/*.test.ts"],
    restoreMocks: true,
  },
});
