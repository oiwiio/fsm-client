import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// В dev-режиме запросы /api/* проксируются на бэкенд: браузер видит один origin,
// поэтому CORS не мешает. Адрес бэкенда меняется в .env (VITE_PROXY_TARGET).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api": {
          target: env.VITE_PROXY_TARGET || "https://unarguably-economic-woodchuck.cloudpub.ru",
          changeOrigin: true,
        },
      },
    },
  };
});
