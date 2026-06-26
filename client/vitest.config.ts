import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      globals: true,
      root: "src",
      testMatch: ["**/test/**/*.test.ts", "**/test/**/*.spec.ts"],
      collectCoverage: true,
      coverageDirectory: "../coverage",
      coverageReporters: ["text", "lcov", "html"],
      setupFiles: [],
    },
  }),
);
