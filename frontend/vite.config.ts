import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    // 构建为相对路径，嵌入后端时无需代理
    base: "./",
  },
});
