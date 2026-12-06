import React, { useMemo, useRef, useState } from "react";
import type { StepperDraftAdapter } from "../../src/fromikForm/types.ts";
import { InputField, RadioField } from "../../src/fields/index.ts";
import { FormikStep } from "../../src/fromikForm/FormikStep.tsx";
import { FormikStepper } from "../../src/fromikForm/FormikStepper.tsx";

type ExampleId = "branching" | "recovery" | "persistence" | "controlled" | "surfaces";

const snippetImports = `import { FormikStep, FormikStepper } from "formik-stepper";
import "formik-stepper/styles.css";`;

const snippets: Record<ExampleId, string> = {
  branching: `import { InputField, RadioField } from "formik-stepper";
${snippetImports}

export function BranchingForm({ save }: { save: () => Promise<void> }) {
  return (
    <FormikStepper
      initialValues={{ accountType: "personal", teamName: "" }}
      nextStepId={(values) =>
        values.accountType === "personal" ? "review" : undefined
      }
      onSubmit={save}
    >
      <FormikStep id="account" label="Account type">
        <RadioField name="accountType" label="Account type" options={[
          { label: "Personal", value: "personal" },
          { label: "Business", value: "business" },
        ]} />
      </FormikStep>
      <FormikStep id="team" label="Team">
        <InputField name="teamName" label="Team name" />
      </FormikStep>
      <FormikStep id="review" label="Review">Review the application.</FormikStep>
    </FormikStepper>
  );
}`,
  recovery: `import { useRef } from "react";
${snippetImports}

export function RecoveryForm({ checkAvailability, save }: {
  checkAvailability: () => Promise<void>;
  save: () => Promise<void>;
}) {
  const failOnce = useRef(true);

  return (
    <FormikStepper
      initialValues={{ workspace: "" }}
      beforeNext={async () => {
        await checkAvailability();
        if (failOnce.current) {
          failOnce.current = false;
          throw new Error("The availability check timed out.");
        }
        return true;
      }}
      onSubmit={save}
    >
      <FormikStep id="workspace" label="Workspace">Choose a workspace.</FormikStep>
      <FormikStep id="confirm" label="Confirm">Confirm the workspace.</FormikStep>
    </FormikStepper>
  );
}`,
  persistence: `import { InputField } from "formik-stepper";
import type { StepperDraftAdapter } from "formik-stepper";
${snippetImports}

const draftAdapter: StepperDraftAdapter = {
  load: () => JSON.parse(localStorage.getItem("onboarding-draft") ?? "null"),
  save: (draft) => localStorage.setItem("onboarding-draft", JSON.stringify(draft)),
};

export function DraftForm({ save }: { save: () => Promise<void> }) {
  return (
    <FormikStepper initialValues={{ project: "" }} draftAdapter={draftAdapter} onSubmit={save}>
      <FormikStep id="project" label="Project">
        <InputField name="project" label="Project name" />
      </FormikStep>
      <FormikStep id="review" label="Review">Review the draft.</FormikStep>
    </FormikStepper>
  );
}`,
  controlled: `import { useState } from "react";
${snippetImports}

export function ControlledForm({ save }: { save: () => Promise<void> }) {
  const [activeStepId, setActiveStepId] = useState("profile");

  return (
    <FormikStepper
      activeStepId={activeStepId}
      onStepChange={setActiveStepId}
      renderStepIndicator={({ activeStepIndex, steps }) => (
        <p>Step {activeStepIndex + 1} of {steps.length}</p>
      )}
      renderNavigation={({ isLastStep, isPending, onNext, onPrevious, onSubmit }) => (
        <nav aria-label="Form actions">
          <button type="button" disabled={isPending || activeStepId === "profile"} onClick={onPrevious}>
            Back
          </button>
          <button type="button" disabled={isPending} onClick={isLastStep ? onSubmit : onNext}>
            {isLastStep ? "Submit" : "Continue"}
          </button>
        </nav>
      )}
      initialValues={{ displayName: "" }}
      onSubmit={save}
    >
      <FormikStep id="profile" label="Profile">Enter profile details.</FormikStep>
      <FormikStep id="review" label="Review">Review your profile.</FormikStep>
    </FormikStepper>
  );
}`,
  surfaces: `${snippetImports}

export function StatusForm({ showStep, save }: {
  showStep: boolean;
  save: () => Promise<void>;
}) {
  return (
    <FormikStepper
      initialValues={{}}
      onSubmit={save}
      renderEmpty={() => <p>No applicable steps.</p>}
      renderCompletion={() => <p>Form submitted successfully.</p>}
    >
      {showStep ? <FormikStep id="confirm" label="Confirm">Ready to submit.</FormikStep> : null}
    </FormikStepper>
  );
}`,
};

const BranchingExample = () => {
  const [instance, setInstance] = useState(0);

  return (
    <div className="behavior-example">
      <div className="behavior-example__note">
        Choose Personal to skip the team step, or Business to include it.
      </div>
      <FormikStepper
        key={instance}
        initialValues={{ accountType: "personal", teamName: "" }}
        indicatorVariant="compact"
        nextStepId={(values) =>
          values.accountType === "personal" ? "review" : undefined
        }
        renderNavigation={({ isLastStep, isPending, onNext, onSubmit }) => (
          <div className="custom-navigation">
            <button type="button" disabled={isPending} onClick={isLastStep ? onSubmit : onNext}>
              {isLastStep ? "Submit path" : "Continue path"}
            </button>
          </div>
        )}
        onSubmit={async () => undefined}
        renderCompletion={() => (
          <div className="behavior-example__result" role="status">
            Branch selected successfully.
            <button type="button" onClick={() => setInstance((value) => value + 1)}>
              Try another path
            </button>
          </div>
        )}
      >
        <FormikStep id="account" label="Account type">
          <RadioField
            name="accountType"
            label="Who is this workspace for?"
            options={[
              { label: "Personal use", value: "personal" },
              { label: "A business team", value: "business" },
            ]}
          />
        </FormikStep>
        <FormikStep id="team" label="Team">
          <InputField
            name="teamName"
            label="Team name"
            helperText="This step only appears on the business path."
          />
        </FormikStep>
        <FormikStep id="review" label="Review">
          <p className="behavior-example__review">The selected path is ready to submit.</p>
        </FormikStep>
      </FormikStepper>
    </div>
  );
};

const RecoveryExample = () => {
  const failNextAttempt = useRef(true);
  const [instance, setInstance] = useState(0);

  const restart = () => {
    failNextAttempt.current = true;
    setInstance((value) => value + 1);
  };

  return (
    <div className="behavior-example">
      <div className="behavior-example__note">
        Continue fails once after a short async check. Use Retry to complete the same transition without losing the entered value.
      </div>
      <FormikStepper
        key={instance}
        initialValues={{ workspace: "North star" }}
        indicatorVariant="compact"
        beforeNext={async () => {
          await new Promise((resolve) => window.setTimeout(resolve, 450));
          if (failNextAttempt.current) {
            failNextAttempt.current = false;
            throw new Error("The availability check timed out. Retry the check.");
          }
          return true;
        }}
        onSubmit={async () => undefined}
        renderCompletion={() => (
          <div className="behavior-example__result" role="status">
            The retry completed without clearing the form.
            <button type="button" onClick={restart}>Run failure again</button>
          </div>
        )}
      >
        <FormikStep id="workspace" label="Workspace">
          <InputField
            name="workspace"
            label="Workspace name"
            helperText="Edit this value before continuing; it remains after failure."
          />
        </FormikStep>
        <FormikStep id="confirm" label="Confirm">
          <p className="behavior-example__review">The async availability check passed.</p>
        </FormikStep>
      </FormikStepper>
    </div>
  );
};

const draftKey = "formik-stepper-v3-playground-draft";

const PersistenceExample = () => {
  const [instance, setInstance] = useState(0);
  const adapter = useMemo<StepperDraftAdapter>(() => ({
    load: () => {
      const saved = window.localStorage.getItem(draftKey);
      return saved ? JSON.parse(saved) : null;
    },
    save: (draft) => window.localStorage.setItem(draftKey, JSON.stringify(draft)),
  }), []);

  const reload = () => setInstance((value) => value + 1);
  const clear = () => {
    window.localStorage.removeItem(draftKey);
    reload();
  };

  return (
    <div className="behavior-example">
      <div className="behavior-example__note">
        Enter a project name, continue, then remount the example. The adapter restores both values and the active stable step ID.
      </div>
      <div className="behavior-example__tools">
        <button type="button" onClick={reload}>Remount from draft</button>
        <button type="button" onClick={clear}>Clear draft</button>
      </div>
      <FormikStepper
        key={instance}
        initialValues={{ project: "" }}
        draftAdapter={adapter}
        indicatorVariant="compact"
        onSubmit={async () => undefined}
      >
        <FormikStep id="project" label="Project">
          <InputField name="project" label="Project name" helperText="Saved through the explicit playground adapter." />
        </FormikStep>
        <FormikStep id="review" label="Review">
          <p className="behavior-example__review">Remount now to verify step restoration.</p>
        </FormikStep>
      </FormikStepper>
    </div>
  );
};

const ControlledExample = () => {
  const [activeStepId, setActiveStepId] = useState("profile");

  return (
    <div className="behavior-example">
      <div className="behavior-example__note">
        Navigation is controlled by the parent while custom indicator, progress, and navigation renderers retain the guarded workflow actions.
      </div>
      <FormikStepper
        activeStepId={activeStepId}
        onStepChange={setActiveStepId}
        initialValues={{ displayName: "" }}
        onSubmit={async () => undefined}
        renderStepIndicator={({ activeStepIndex, steps }) => (
          <div className="custom-indicator" aria-label={`Step ${activeStepIndex + 1} of ${steps.length}`}>
            <strong>{steps[activeStepIndex]?.label}</strong>
            <span>{activeStepIndex + 1} / {steps.length}</span>
          </div>
        )}
        renderProgress={({ activeStepIndex, steps }) => (
          <progress max={steps.length} value={activeStepIndex + 1} aria-label="Workflow progress" />
        )}
        renderNavigation={({ isFirstStep, isLastStep, isPending, onNext, onPrevious, onSubmit }) => (
          <div className="custom-navigation">
            <button type="button" disabled={isFirstStep || isPending} onClick={onPrevious}>Back</button>
            <button type="button" disabled={isPending} onClick={isLastStep ? onSubmit : onNext}>
              {isLastStep ? "Save profile" : "Review profile"}
            </button>
          </div>
        )}
      >
        <FormikStep id="profile" label="Profile">
          <InputField name="displayName" label="Display name" />
        </FormikStep>
        <FormikStep id="review" label="Review">
          <p className="behavior-example__review">The parent currently controls <code>{activeStepId}</code>.</p>
        </FormikStep>
      </FormikStepper>
    </div>
  );
};

const SurfaceExample = () => {
  const [showEmpty, setShowEmpty] = useState(true);
  const [instance, setInstance] = useState(0);

  return (
    <div className="behavior-example">
      <div className="behavior-example__note">
        Switch between a custom empty state and a one-step workflow with a custom completion surface.
      </div>
      <div className="behavior-example__tools">
        <button type="button" aria-pressed={showEmpty} onClick={() => setShowEmpty(true)}>Empty state</button>
        <button type="button" aria-pressed={!showEmpty} onClick={() => setShowEmpty(false)}>Completion state</button>
      </div>
      {showEmpty ? (
        <FormikStepper
          initialValues={{}}
          onSubmit={async () => undefined}
          renderEmpty={() => <div className="custom-empty" role="status"><strong>No applicable steps</strong><span>Change the selection to preview completion.</span></div>}
        >
          {null}
        </FormikStepper>
      ) : (
        <FormikStepper
          key={instance}
          initialValues={{ confirmation: "Ready" }}
          onSubmit={async () => undefined}
          renderCompletion={({ values }) => (
            <div className="custom-empty" role="status">
              <strong>Custom completion</strong>
              <span>Submitted value: {String(values.confirmation)}</span>
              <button type="button" onClick={() => setInstance((value) => value + 1)}>Run again</button>
            </div>
          )}
        >
          <FormikStep id="confirm" label="Confirm">
            <InputField name="confirmation" label="Confirmation" readOnly />
          </FormikStep>
        </FormikStepper>
      )}
    </div>
  );
};

const examples: Record<ExampleId, () => React.JSX.Element> = {
  branching: BranchingExample,
  recovery: RecoveryExample,
  persistence: PersistenceExample,
  controlled: ControlledExample,
  surfaces: SurfaceExample,
};

export const WorkflowExamples = () => {
  const [example, setExample] = useState<ExampleId>("branching");
  const ActiveExample = examples[example];

  return (
    <section className="workflow-gallery" aria-labelledby="workflow-gallery-title">
      <div className="workflow-gallery__heading">
        <div>
          <p className="preview__status">Workflow behavior</p>
          <h2 id="workflow-gallery-title">Test navigation contracts</h2>
          <p>These specimens exercise behavior that static API examples cannot show.</p>
        </div>
        <div className="workflow-gallery__tabs" aria-label="Workflow example">
          <button type="button" aria-pressed={example === "branching"} onClick={() => setExample("branching")}>Conditional branch</button>
          <button type="button" aria-pressed={example === "recovery"} onClick={() => setExample("recovery")}>Async recovery</button>
          <button type="button" aria-pressed={example === "persistence"} onClick={() => setExample("persistence")}>Draft persistence</button>
          <button type="button" aria-pressed={example === "controlled"} onClick={() => setExample("controlled")}>Controlled + slots</button>
          <button type="button" aria-pressed={example === "surfaces"} onClick={() => setExample("surfaces")}>Empty + completion</button>
        </div>
      </div>

      <div className="workflow-gallery__canvas">
        <ActiveExample />
      </div>

      <details className="workflow-gallery__code">
        <summary>View integration code</summary>
        <pre tabIndex={0}><code>{snippets[example]}</code></pre>
      </details>
    </section>
  );
};
