import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // 相对路径，兼容 CloudBase 根域名与 GitHub Pages 子路径
  base: "./",
});