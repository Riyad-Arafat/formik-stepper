import React from "react";
import { getIn, type FormikErrors, type FormikValues } from "formik";
import type { StepValidationError } from "./types.ts";

type NamedElementProps = {
  children?: React.ReactNode;
  name?: string;
};

/**
 * Collects unique field names from the rendered step's JSX.
 *
 * @param parent - The step or child nodes to inspect.
 * @param names - The field names accumulated in their first occurrence order.
 */
function collectFieldNames(parent: React.ReactNode, names: Set<string>): void {
  React.Children.forEach(parent, (child) => {
    if (!React.isValidElement<NamedElementProps>(child)) return;

    if (child.props.name) {
      names.add(child.props.name);
      return;
    }

    collectFieldNames(child.props.children, names);
  });
}

/**
 * Finds error messages for the current step, including nested Formik paths.
 *
 * @param errors - Formik's validation errors for the current values.
 * @param currentStep - The step whose fields should be checked.
 * @returns One error per invalid field, in field order.
 */
export function getStepValidationErrors(
  errors: FormikErrors<FormikValues>,
  currentStep: React.ReactNode,
): StepValidationError[] {
  if (Object.keys(errors).length === 0) return [];

  const names = new Set<string>();
  collectFieldNames(currentStep, names);
  return Array.from(names).flatMap((field) => {
    const message = getIn(errors, field);
    return typeof message === "string" && message ? [{ field, message }] : [];
  });
}
