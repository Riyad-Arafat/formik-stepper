import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    emptyOutDir: true,
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        core: resolve(import.meta.dirname, "src/core.ts"),
        default: resolve(import.meta.dirname, "src/default.ts"),
        persistence: resolve(import.meta.dirname, "src/persistence.ts"),
        "fields/checkbox": resolve(import.meta.dirname, "src/fields/CheckBoxField/index.ts"),
        "fields/input": resolve(import.meta.dirname, "src/fields/InputField/index.ts"),
        "fields/number": resolve(import.meta.dirname, "src/fields/NumberField/index.tsx"),
        "fields/radio": resolve(import.meta.dirname, "src/fields/RadioField/index.tsx"),
        "fields/select": resolve(import.meta.dirname, "src/fields/SelectField/index.tsx"),
        "fields/switch": resolve(import.meta.dirname, "src/fields/SwitchField/index.tsx"),
        "fields/textarea": resolve(import.meta.dirname, "src/fields/TextAreaField/index.tsx"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: [
        "classnames",
        "formik",
        "react",
        "react-dom",
        "react-select",
      ],
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name]-[hash].js",
      },
    },
  },
});
