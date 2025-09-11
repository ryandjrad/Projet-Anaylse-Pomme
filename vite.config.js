import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        pro: "index-pro.html",
      },
      output: {
        chunkFileNames: "assets/chunk-[hash].js",
        entryFileNames: "assets/entry-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
    sourcemap: true,
    target: "es2020",
  },
  server: {
    port: 5173,
    open: false,
  },
  preview: {
    port: 5174,
  },
});
