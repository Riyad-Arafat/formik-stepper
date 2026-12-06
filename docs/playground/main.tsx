import React from "react";
import { createRoot } from "react-dom/client";
import { Workbench } from "./Workbench.tsx";
// @ts-expect-error CSS imports are handled by the bundler.
import "../../src/styles.css";
// @ts-expect-error CSS imports are handled by the bundler.
import "./playground.css";
// @ts-expect-error CSS imports are handled by the bundler.
import "./builder/builder.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("The documentation playground requires a #root element.");
}

createRoot(root).render(
  <React.StrictMode>
    <Workbench />
  </React.StrictMode>,
);
