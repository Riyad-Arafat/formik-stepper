import type { FormikErrors, FormikValues } from "formik";
import type { StepIndicatorVariant } from "../../../src/fromikForm/types.ts";

export const fieldTypes = {
  text: { label: "Text", icon: "Aa", component: "InputField" },
  email: { label: "Email", icon: "@", component: "InputField" },
  password: { label: "Password", icon: "•••", component: "InputField" },
  number: { label: "Number", icon: "#", component: "NumberField" },
  textarea: { label: "Long text", icon: "≡", component: "TextAreaField" },
  select: { label: "Select", icon: "⌄", component: "SelectField" },
  radio: { label: "Radio group", icon: "◉", component: "RadioField" },
  checkbox: { label: "Checkbox", icon: "☑", component: "CheckBoxField" },
  switch: { label: "Switch", icon: "↔", component: "SwitchField" },
} as const;

export type FieldKind = keyof typeof fieldTypes;

export interface BuilderField {
  id: string;
  kind: FieldKind;
  name: string;
  label: string;
  helperText: string;
  required: boolean;
  choices: string;
}

export interface BuilderStep {
  id: string;
  label: string;
  fields: BuilderField[];
}

export function hasChoices(kind: FieldKind) {
  return kind === "select" || kind === "radio";
}

export function createField(kind: FieldKind, id: string): BuilderField {
  return {
    id,
    kind,
    name: id.replaceAll("-", "_"),
    label: fieldTypes[kind].label,
    helperText: "",
    required: false,
    choices: hasChoices(kind) ? "Option 1\nOption 2" : "",
  };
}

export const starterSteps: BuilderStep[] = [
  {
    id: "contact",
    label: "Contact",
    fields: [
      { ...createField("text", "full-name"), name: "fullName", label: "Full name", required: true },
      { ...createField("email", "email"), name: "email", label: "Work email", required: true },
    ],
  },
  {
    id: "project",
    label: "Project",
    fields: [
      { ...createField("textarea", "project-brief"), name: "projectBrief", label: "Project brief" },
    ],
  },
];

export function fieldOptions(field: BuilderField) {
  return [...new Set(field.choices.split("\n").map((choice) => choice.trim()).filter(Boolean))]
    .map((label) => ({ label, value: label }));
}

export function initialValuesFor(fields: BuilderField[]) {
  return Object.fromEntries(fields.map(({ kind, name }) => [
    name,
    kind === "checkbox" || kind === "switch" ? false : kind === "select" ? null : "",
  ]));
}

export function validateBuilderValues(fields: Pick<BuilderField, "name" | "label" | "required" | "kind">[], values: FormikValues) {
  const errors: FormikErrors<FormikValues> = {};
  for (const { name, label, required, kind } of fields) {
    const value = values[name];
    const empty = value == null || value === false || (typeof value === "string" && !value.trim());
    if (required && empty) errors[name] = label + " is required.";
    if (kind === "email" && !empty && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
      errors[name] = "Enter a valid email address.";
    }
  }
  return errors;
}

export function fieldProblem(field: BuilderField, fields: BuilderField[]) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(field.name) || field.name in Object.prototype || field.name === "prototype") {
    return "Use a simple field name, such as workEmail.";
  }
  if (fields.some((other) => other.id !== field.id && other.name === field.name)) {
    return "Field names must be unique across steps.";
  }
  if (!field.label.trim()) return "Enter a field label.";
  if (hasChoices(field.kind) && fieldOptions(field).length === 0) return "Add at least one option.";
}

export function moveField(steps: BuilderStep[], field: BuilderField, stepId: string, beforeId?: string) {
  if (field.id === beforeId) return steps;

  return steps.map((step) => {
    const fields = step.fields.filter(({ id }) => id !== field.id);
    if (step.id === stepId) {
      const index = beforeId ? fields.findIndex(({ id }) => id === beforeId) : -1;
      fields.splice(index < 0 ? fields.length : index, 0, field);
    }
    return fields.length !== step.fields.length || step.id === stepId ? { ...step, fields } : step;
  });
}

export function buildSnippet(steps: BuilderStep[], variant: StepIndicatorVariant) {
  const fields = steps.flatMap((step) => step.fields);
  const imports = Array.from(new Set(["FormikStep", "FormikStepper", ...fields.map(({ kind }) => fieldTypes[kind].component)]));
  const validationFields = fields.filter(({ required, kind }) => required || kind === "email")
    .map(({ name, label, required, kind }) => ({ name, label, required, kind }));
  const jsx = steps.map((step) => {
    const controls = step.fields.map((field) => {
      const { kind, name, label, helperText, required } = field;
      const props = [
        `name={${JSON.stringify(name)}}`,
        `label={${JSON.stringify(label)}}`,
        helperText && `helperText={${JSON.stringify(helperText)}}`,
        required && "required",
        (kind === "email" || kind === "password") && `type="${kind}"`,
        hasChoices(kind) && `options={${JSON.stringify(fieldOptions(field))}}`,
      ].filter(Boolean);
      return `        <${fieldTypes[kind].component} ${props.join(" ")} />`;
    });
    return [
      `      <FormikStep id={${JSON.stringify(step.id)}} label={${JSON.stringify(step.label)}}>`,
      ...controls,
      "      </FormikStep>",
    ].join("\n");
  }).join("\n");

  const validation = validationFields.length ? `import type { FormikErrors, FormikValues } from "formik";

const validationFields = ${JSON.stringify(validationFields, null, 2)};

function validate(values: FormikValues) {
  const errors: FormikErrors<FormikValues> = {};
  for (const { name, label, required, kind } of validationFields) {
    const value = values[name];
    const empty = value == null || value === false || (typeof value === "string" && !value.trim());
    if (required && empty) errors[name] = label + " is required.";
    if (kind === "email" && !empty && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(value))) {
      errors[name] = "Enter a valid email address.";
    }
  }
  return errors;
}

` : "";

  return `import React from "react";
import { ${imports.join(", ")} } from "formik-stepper/default";
import type { FormikStepperProps } from "formik-stepper/default";
import "formik-stepper/styles.css";
${validation}
const initialValues = ${JSON.stringify(initialValuesFor(fields), null, 2)};

export function CustomForm({ onSubmit }: {
  onSubmit: FormikStepperProps["onSubmit"];
}) {
  return (
    <FormikStepper initialValues={initialValues} indicatorVariant="${variant}"${validation ? " validate={validate}" : ""} onSubmit={onSubmit}>
${jsx}
    </FormikStepper>
  );
}
`;
}
