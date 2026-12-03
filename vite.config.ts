import { fileURLToPath, URL } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

/**
 * Library build, run in two passes (see the `build` script):
 * - default mode → ES module; `vue` and `jalaali-js` stay external for the consumer's bundler.
 * - `--mode umd` → UMD for `<script>`/CDN use. jalaali-js (v2+) no longer ships a UMD build,
 *   so it is bundled in; only `vue` is expected as the global `Vue`.
 */
export default defineConfig(({ mode }) => {
  const umd = mode === "umd";

  return {
    plugins: [vue()],
    build: {
      lib: {
        entry: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
        name: "JalaliDateTimePicker",
        formats: umd ? ["umd"] : ["es"],
        fileName: (format) => `jalali-datetime-picker.${format}.${format === "umd" ? "cjs" : "js"}`,
        cssFileName: "index",
      },
      rollupOptions: {
        external: umd ? ["vue"] : ["vue", "jalaali-js"],
        output: { globals: { vue: "Vue" } },
      },
      outDir: "dist",
      // The UMD pass adds to the output of the ES pass.
      emptyOutDir: !umd,
      // CSS is identical in both passes; emit it once.
      cssCodeSplit: false,
    },
  };
});
