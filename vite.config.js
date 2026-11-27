import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig({
  server: {
    port: 3000,
    open: false,
  },
  build: {
    target: "esnext",
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
  plugins: [
    viteStaticCopy({
      targets: [
        {
          src: "src/assets",
          dest: "src",
        },
      ],
    }),
  ],
});
