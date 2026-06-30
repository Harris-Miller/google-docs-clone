import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { TanStackRouterRspack } from '@tanstack/router-plugin/rspack';

export default defineConfig({
  html: {
    title: 'Google Docs Clone',
  },
  plugins: [pluginReact()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        changeOrigin: true,
        target: 'http://localhost:3000',
      },
      '/socket.io': {
        changeOrigin: true,
        target: 'http://localhost:3000',
        ws: true,
      },
    },
  },
  source: {
    entry: {
      index: './src/main.tsx',
    },
  },
  tools: {
    rspack: {
      plugins: [
        TanStackRouterRspack({
          autoCodeSplitting: true,
          target: 'react',
        }),
      ],
    },
  },
});
