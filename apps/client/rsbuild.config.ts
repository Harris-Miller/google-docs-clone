import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { TanStackRouterRspack } from "@tanstack/router-plugin/rspack";

const apiUrl = process.env.PUBLIC_API_URL ?? "http://localhost:3001";
const wsUrl = process.env.PUBLIC_WS_URL ?? "ws://localhost:3001";

export default defineConfig({
  plugins: [pluginReact()],
  source: {
    entry: {
      index: "./src/main.tsx",
    },
    define: {
      "import.meta.env.PUBLIC_API_URL": JSON.stringify(apiUrl),
      "import.meta.env.PUBLIC_WS_URL": JSON.stringify(wsUrl),
    },
  },
  html: {
    title: "Google Docs Clone",
  },
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: apiUrl,
        changeOrigin: true,
      },
    },
  },
  tools: {
    rspack: {
      plugins: [
        TanStackRouterRspack({
          target: "react",
          autoCodeSplitting: true,
        }),
      ],
    },
  },
});
