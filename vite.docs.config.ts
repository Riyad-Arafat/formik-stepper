import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  root: resolve(import.meta.dirname, "docs/playground"),
  base: "./",
  plugins: [
    {
      name: "docs-index",
      apply: "build",
      async buildStart() {
        this.emitFile({
          type: "asset",
          fileName: "llms.txt",
          source: await readFile(resolve(import.meta.dirname, "llms.txt")),
        });
      },
    },
  ],
  build: {
    emptyOutDir: true,
    outDir: resolve(import.meta.dirname, "docs-dist"),
  },
});
