import { defineConfig } from "vitest/config";
export default defineConfig({
  server: {
    fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/data/**", "**/*.sqlite*"] },
    proxy: { "/api": "http://127.0.0.1:4173" },
  },
  build: { assetsInlineLimit: 0, target: "es2022", chunkSizeWarningLimit: 900 },
  test: { include: ["test/**/*.test.{ts,mjs}"], testTimeout: 30000 },
});
