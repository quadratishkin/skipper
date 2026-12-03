import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), svgr()],
  build: {
    // Единственный тяжёлый чанк — MDXEditor. Он уже грузится лениво
    // вместе с редактором markdown, поэтому не дробим его на куски,
    // которые увеличивают суммарный размер загрузки.
    chunkSizeWarningLimit: 850,
  },
  server: {
    watch: {
      usePolling: true,
      interval: 100,
    },
    proxy: {
      "/api": {
        target: "https://dev.tskipper.ru",
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
  },
});
