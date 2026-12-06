import type { StepIndicatorVariant } from "../../../src/fromikForm/types.ts";
import { createField, fieldTypes, starterSteps } from "./formDefinition.ts";
import type { BuilderField, BuilderStep } from "./formDefinition.ts";

export interface BuilderDraft {
  steps: BuilderStep[];
  variant: StepIndicatorVariant;
}

export const draftKey = "formik-stepper.builder.v1";

export const templates = {
  project: { label: "Project inquiry", steps: starterSteps },
  blank: { label: "Blank form", steps: [{ id: "details", label: "Details", fields: [] }] },
  feedback: {
    label: "Customer feedback",
    steps: [
      {
        id: "experience",
        label: "Experience",
        fields: [
          { ...createField("radio", "satisfaction"), label: "How was your experience?", choices: "Great\nOkay\nPoor", required: true },
          { ...createField("textarea", "comments"), label: "What could we improve?" },
        ],
      },
      {
        id: "follow-up",
        label: "Follow-up",
        fields: [
          { ...createField("email", "reply-email"), label: "Email address", helperText: "Leave this blank if you prefer to stay anonymous." },
        ],
      },
    ],
  },
} satisfies Record<string, { label: string; steps: BuilderStep[] }>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isField(value: unknown): value is BuilderField {
  return isRecord(value)
    && typeof value.id === "string" && value.id.length > 0
    && typeof value.kind === "string" && Object.hasOwn(fieldTypes, value.kind)
    && typeof value.name === "string" && typeof value.label === "string"
    && typeof value.helperText === "string" && typeof value.choices === "string"
    && typeof value.required === "boolean";
}

function isStep(value: unknown): value is BuilderStep {
  return isRecord(value) && typeof value.id === "string" && value.id.length > 0
    && typeof value.label === "string" && Array.isArray(value.fields) && value.fields.every(isField);
}

function isDraft(value: unknown): value is BuilderDraft {
  if (!isRecord(value) || !Array.isArray(value.steps) || value.steps.length === 0 || !value.steps.every(isStep)) {
    return false;
  }
  const ids = value.steps.flatMap((step) => [step.id, ...step.fields.map((field) => field.id)]);
  return new Set(ids).size === ids.length
    && (value.variant === "numbered" || value.variant === "progress" || value.variant === "compact" || value.variant === "vertical");
}

export function readDraft(): { draft: BuilderDraft; status: "New" | "Saved" | "Unavailable" } {
  const fallback: BuilderDraft = { steps: starterSteps, variant: "numbered" };
  try {
    const stored = window.localStorage.getItem(draftKey);
    if (stored === null) return { draft: fallback, status: "New" };
    const value: unknown = JSON.parse(stored);
    if (isDraft(value)) return { draft: value, status: "Saved" };
    return { draft: fallback, status: "Unavailable" };
  } catch {
    return { draft: fallback, status: "Unavailable" };
  }
}

export function writeDraft(draft: BuilderDraft) {
  try {
    window.localStorage.setItem(draftKey, JSON.stringify(draft));
    return "Saved";
  } catch {
    return "Unavailable";
  }
}
