import React, { useState } from "react";
import type { FormikValues } from "formik";
import {
  CheckBoxField, InputField, NumberField, RadioField, SelectField, SwitchField, TextAreaField,
} from "../../../src/fields/index.ts";
import { FormikStep } from "../../../src/fromikForm/FormikStep.tsx";
import { FormikStepper } from "../../../src/fromikForm/FormikStepper.tsx";
import type { StepIndicatorVariant } from "../../../src/fromikForm/types.ts";
import { fieldOptions, initialValuesFor, validateBuilderValues } from "./formDefinition.ts";
import type { BuilderField, BuilderStep } from "./formDefinition.ts";

function renderField(field: BuilderField) {
  const { kind, name, label, required, helperText } = field;
  const props = { name, label, required, helperText: helperText || undefined };

  switch (kind) {
    case "number": return <NumberField {...props} />;
    case "textarea": return <TextAreaField {...props} />;
    case "select": return <SelectField {...props} options={fieldOptions(field)} />;
    case "radio": return <RadioField {...props} options={fieldOptions(field)} />;
    case "checkbox": return <CheckBoxField {...props} />;
    case "switch": return <SwitchField {...props} />;
    default: return <InputField {...props} type={kind} />;
  }
}

export function FormPreview({ steps, variant }: { steps: BuilderStep[]; variant: StepIndicatorVariant }) {
  const fields = steps.flatMap((step) => step.fields);
  const [restart, setRestart] = useState(0);

  function renderPayload(values: FormikValues) {
    const payload = Object.fromEntries(fields.map(({ kind, name }) => [
      name, kind === "password" && values[name] ? "[hidden]" : values[name],
    ]));
    return (
      <div className="builder__result">
        <h2>Form submitted</h2>
        <p>This preview keeps the payload in the browser.</p>
        <pre tabIndex={0} aria-label="Submitted values">{JSON.stringify(payload, null, 2)}</pre>
        <button type="button" onClick={() => setRestart((value) => value + 1)}>Restart preview</button>
      </div>
    );
  }

  return (
    <div className="builder__preview">
      <FormikStepper
        key={restart}
        initialValues={initialValuesFor(fields)}
        indicatorVariant={variant}
        validate={(values) => validateBuilderValues(fields, values)}
        onSubmit={() => undefined}
        renderCompletion={({ values }) => renderPayload(values)}
      >
        {steps.map((step) => (
          <FormikStep key={step.id} id={step.id} label={step.label}>
            <div className="builder__preview-fields">
              <h2>{step.label}</h2>
              {step.fields.map((field) => <React.Fragment key={field.id}>{renderField(field)}</React.Fragment>)}
            </div>
          </FormikStep>
        ))}
      </FormikStepper>
    </div>
  );
}
