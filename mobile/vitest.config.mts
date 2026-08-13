import { defineConfig } from "vitest/config";
import path from "node:path";

/**
 * Only pure logic is tested here — no React Native, so no jest-expo needed.
 * The cross-boundary `@server/*` imports in these modules are type-only and
 * are erased before this runs, so they need no runtime resolution.
 */
export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.{test,spec}.ts"],
  },
  resolve: {
    alias: {
      "~": path.resolve(__dirname, "./src"),
    },
  },
});
