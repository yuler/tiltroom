import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import agentcue from "agentcue/vite";
import { defineConfig } from "vite";
import { i18nStaticPagesPlugin } from "./vite-i18n-pages";
import { levelVaultPlugin } from "./vite-level-vault";

export default defineConfig({
  base: "/",
  plugins: [
    react(),
    tailwindcss(),
    agentcue(),
    i18nStaticPagesPlugin(),
    levelVaultPlugin(),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
      },
    },
  },
});
