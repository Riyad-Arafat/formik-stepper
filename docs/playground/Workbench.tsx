import React, { useEffect, useState } from "react";
import { Playground } from "./Playground.tsx";
import { FormBuilder } from "./builder/FormBuilder.tsx";

const isBuilderRoute = () => window.location.hash === "#builder";

export function Workbench() {
  const [showBuilder, setShowBuilder] = useState(isBuilderRoute);
  const [builderVisited, setBuilderVisited] = useState(isBuilderRoute);

  useEffect(() => {
    function navigate() {
      const builderRoute = isBuilderRoute();
      setShowBuilder(builderRoute);
      if (builderRoute) setBuilderVisited(true);

      if (window.location.hash === "#builder" || window.location.hash === "#playground") {
        window.scrollTo(0, 0);
      }
    }

    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    document.title = showBuilder
      ? "Formik Stepper Form Builder | Drag and Drop React Forms"
      : "Formik Stepper Playground | React Multi-Step Form Builder";
    const route = showBuilder ? "builder" : "playground";
    if (window.location.hash === `#${route}`) {
      document.getElementById(route)?.focus({ preventScroll: true });
    }
  }, [showBuilder]);

  return (
    <div className="workbench">
      <header className="workbench__header">
        <a className="workbench__brand" href="#playground">
          <span aria-hidden="true" className="workbench__mark"><i /><i /><i /></span>
          Formik Stepper
        </a>
        <nav className="workbench__nav" aria-label="Workbench">
          <a href="#playground" aria-current={!showBuilder ? "page" : undefined}>Playground</a>
          <a href="#builder" aria-current={showBuilder ? "page" : undefined}>Form builder</a>
        </nav>
        <nav className="workbench__links" aria-label="Project resources">
          <a className="workbench__source" href="https://www.npmjs.com/package/formik-stepper" aria-label="Formik Stepper on npm">npm ↗</a>
          <a className="workbench__source" href="https://github.com/Riyad-Arafat/formik-stepper">GitHub ↗</a>
        </nav>
      </header>
      {!showBuilder && <Playground />}
      {builderVisited && <div hidden={!showBuilder}><FormBuilder active={showBuilder} /></div>}
    </div>
  );
}
