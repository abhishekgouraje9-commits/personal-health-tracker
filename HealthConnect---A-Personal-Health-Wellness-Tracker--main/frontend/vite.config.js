import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const { PHT_DEV_API } = loadEnv(mode, process.cwd(), "PHT_");
  const proxy = { "/api": {
    target: PHT_DEV_API || "http://localhost:8080",
    changeOrigin: true,
    rewrite: path => path.replace(/^\/api/, ""),
  }};
  return { plugins: [react(), tailwindcss()], server: { proxy }, preview: { proxy } };
});
