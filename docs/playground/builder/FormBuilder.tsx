import React, { useRef, useState } from "react";
import type { DragEvent } from "react";
import type { StepIndicatorVariant } from "../../../src/fromikForm/types.ts";
import { CodePanel } from "../CodePanel.tsx";
import { PreviewFrame } from "../PreviewFrame.tsx";
import { readDraft, templates, writeDraft } from "./builderDraft.ts";
import type { BuilderDraft } from "./builderDraft.ts";
import { FormPreview } from "./FormPreview.tsx";
import { buildSnippet, createField, fieldProblem, fieldTypes, hasChoices, moveField } from "./formDefinition.ts";
import type { BuilderField, FieldKind } from "./formDefinition.ts";

type DragItem = { kind: FieldKind } | { field: BuilderField };
type View = "Design" | "Preview" | "Code";

const palette = Object.entries(fieldTypes) as [FieldKind, (typeof fieldTypes)[FieldKind]][];

export function FormBuilder({ active }: { active: boolean }) {
  const [saved] = useState(readDraft);
  const [draft, setDraft] = useState(saved.draft);
  const [saveStatus, setSaveStatus] = useState(saved.status);
  const [template, setTemplate] = useState<keyof typeof templates>("project");
  const { steps, variant } = draft;
  const [activeStepId, setActiveStepId] = useState(steps[0].id);
  const [selectedId, setSelectedId] = useState<string | null>(steps[0].fields[0]?.id ?? null);
  const [view, setView] = useState<View>("Design");
  const [dragging, setDragging] = useState(false);
  const [dropTarget, setDropTarget] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const dragItem = useRef<DragItem | null>(null);
  const nextId = useRef(1);
  const fieldLabelInput = useRef<HTMLInputElement>(null);

  const activeIndex = steps.findIndex((step) => step.id === activeStepId);
  const activeStep = steps[activeIndex];
  const fields = steps.flatMap((step) => step.fields);
  const selected = activeStep.fields.find((field) => field.id === selectedId);
  const invalidStep = steps.find((step) => !step.label.trim());
  const invalidField = fields.find((field) => fieldProblem(field, fields));
  const canRun = fields.length > 0 && !invalidStep && !invalidField;

  function updateDraft(next: BuilderDraft) {
    setDraft(next);
    setSaveStatus(writeDraft(next));
  }

  function setSteps(updated: BuilderDraft["steps"]) {
    updateDraft({ ...draft, steps: updated });
  }

  function allocateId(prefix: "step" | "field") {
    const ids = new Set([
      ...steps.map((step) => step.id),
      ...fields.flatMap((field) => [field.id, field.name.replaceAll("_", "-")]),
    ]);
    let id: string;
    do {
      id = `${prefix}-${nextId.current++}`;
    } while (ids.has(id));
    return id;
  }

  function loadTemplate() {
    const selectedTemplate = templates[template];
    const current = JSON.stringify(draft);
    const next: BuilderDraft = { steps: selectedTemplate.steps, variant: "numbered" };
    if (current !== JSON.stringify(next) && !window.confirm(`Replace your current form with “${selectedTemplate.label}”?`)) return;

    finishDrag();
    updateDraft(next);
    selectStep(next.steps[0].id);
    setView("Design");
    setAnnouncement(`${selectedTemplate.label} loaded.`);
  }

  function selectStep(id: string) {
    setActiveStepId(id);
    setSelectedId(null);
  }

  function addStep() {
    const step = { id: allocateId("step"), label: `Step ${steps.length + 1}`, fields: [] };
    setSteps([...steps, step]);
    selectStep(step.id);
    setAnnouncement(`${step.label} added.`);
  }

  function reorderStep(offset: number) {
    const updated = [...steps];
    updated.splice(activeIndex, 1);
    updated.splice(activeIndex + offset, 0, activeStep);
    setSteps(updated);
    setAnnouncement(`${activeStep.label} moved to position ${activeIndex + offset + 1}.`);
  }

  function removeStep() {
    const remaining = steps.filter(({ id }) => id !== activeStepId);
    if (activeStep.fields.length && !window.confirm(`Remove “${activeStep.label}” and all its fields?`)) return;
    setSteps(remaining);
    selectStep(remaining[Math.min(activeIndex, remaining.length - 1)].id);
    setAnnouncement(`${activeStep.label} removed.`);
  }

  function placeField(item: DragItem, stepId: string, beforeId?: string) {
    const field = "field" in item ? item.field : createField(item.kind, allocateId("field"));
    setSteps(moveField(steps, field, stepId, beforeId));
    setActiveStepId(stepId);
    setSelectedId(field.id);
    setAnnouncement(`${field.label || "Field"} ${"field" in item ? "moved" : "added"} to ${steps.find(({ id }) => id === stepId)?.label}.`);
  }

  function updateField(changes: Partial<BuilderField>) {
    setSteps(steps.map((step) => step.id === activeStepId
      ? { ...step, fields: step.fields.map((field) => field.id === selectedId ? { ...field, ...changes } : field) }
      : step));
  }

  function removeField(field: BuilderField) {
    setSteps(steps.map((step) => step.id === activeStepId
      ? { ...step, fields: step.fields.filter(({ id }) => id !== field.id) }
      : step));
    setSelectedId(null);
    setAnnouncement(`${field.label || "Field"} removed.`);
  }

  function startDrag(event: DragEvent, item: DragItem) {
    dragItem.current = item;
    event.dataTransfer.effectAllowed = "field" in item ? "move" : "copy";
    event.dataTransfer.setData("text/plain", "Formik Stepper field");
    setDragging(true);
  }

  function finishDrag() {
    dragItem.current = null;
    setDragging(false);
    setDropTarget("");
  }

  function dropProps(target: string, stepId: string, beforeId?: string) {
    return {
      "data-drop-active": dropTarget === target || undefined,
      onDragOver(event: DragEvent) {
        if (!dragItem.current) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "field" in dragItem.current ? "move" : "copy";
        setDropTarget(target);
      },
      onDragLeave(event: DragEvent) {
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
        setDropTarget((current) => current === target ? "" : current);
      },
      onDrop(event: DragEvent) {
        if (!dragItem.current) return;
        event.preventDefault();
        placeField(dragItem.current, stepId, beforeId);
        finishDrag();
      },
    };
  }

  return (
    <main className="studio builder" id="builder" tabIndex={-1}>
      <div className="studio__heading">
        <div>
          <h1>Form builder</h1>
          <p>Arrange your steps and fields, test the form, then copy the React code.</p>
        </div>
        <div className="builder__views" role="group" aria-label="Builder view">
          {(["Design", "Preview", "Code"] as const).map((option) => (
            <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}>
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="builder__draft">
        <div className="builder__templates">
          <label>
            Start from
            <select value={template} onChange={(event) => setTemplate(event.target.value as keyof typeof templates)}>
              {Object.entries(templates).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
            </select>
          </label>
          <button type="button" onClick={loadTemplate}>Load template</button>
        </div>
        <span className="builder__save-status" role="status">
          {saveStatus === "Saved" ? "Saved in this browser" : saveStatus === "Unavailable" ? "Draft storage unavailable" : "Edits save in this browser"}
        </span>
      </div>

      {view === "Design" && <div className="builder__steps" aria-label="Form steps">
        <ol>
          {steps.map((step, index) => (
            <li key={step.id}>
              <button type="button" aria-pressed={step.id === activeStepId} onClick={() => selectStep(step.id)} {...dropProps(step.id, step.id)}>
                <span className="builder__step-number">{index + 1}</span>
                <span>{step.label || "Untitled step"}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" onClick={addStep}>+ Add step</button>
      </div>}

      <p role="status" className="studio__sr-only">{announcement}</p>

      {view === "Design" ? (
        <div className="builder__grid">
          <aside className="builder__panel" aria-labelledby="palette-title">
            <h2 id="palette-title">Field library</h2>
            <p>Drag onto a step or click to add.</p>
            <div className="builder__palette">
              {palette.map(([kind, option]) => (
                <button
                  key={kind}
                  type="button"
                  draggable
                  onDragStart={(event) => startDrag(event, { kind })}
                  onDragEnd={finishDrag}
                  onClick={() => placeField({ kind }, activeStepId)}
                >
                  <span className="builder__glyph" aria-hidden="true">{option.icon}</span>
                  {option.label}
                  <span className="builder__plus" aria-hidden="true">+</span>
                </button>
              ))}
            </div>
          </aside>

          <section className="builder__canvas" aria-labelledby="canvas-title">
            <div className="builder__canvas-heading">
              <div>
                <span>Step {activeIndex + 1} of {steps.length}</span>
                <h2 id="canvas-title">{activeStep.label || "Untitled step"}</h2>
              </div>
              <span>{activeStep.fields.length} {activeStep.fields.length === 1 ? "field" : "fields"}</span>
            </div>
            <ol className="builder__fields">
              {activeStep.fields.map((field, index) => {
                const label = field.label || "Untitled field";
                const problem = fieldProblem(field, fields);
                return (
                  <li key={field.id} className="builder__field" {...dropProps(field.id, activeStepId, field.id)}>
                    <button
                      type="button"
                      className="builder__field-select"
                      aria-pressed={selectedId === field.id}
                      draggable
                      onDragStart={(event) => startDrag(event, { field })}
                      onDragEnd={finishDrag}
                      onClick={() => setSelectedId(field.id)}
                    >
                      <span className="builder__grip" aria-hidden="true">⠿</span>
                      <span className="builder__glyph" aria-hidden="true">{fieldTypes[field.kind].icon}</span>
                      <span className="builder__field-text">
                        <strong>{label}{field.required ? " *" : ""}</strong>
                        <code>{field.name || "Unnamed"}</code>
                        {problem && <small>{problem}</small>}
                      </span>
                    </button>
                    <div className="builder__field-actions">
                      <button type="button" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => placeField({ field }, activeStepId, activeStep.fields[index - 1].id)}>↑</button>
                      <button type="button" aria-label={`Move ${label} down`} disabled={index === activeStep.fields.length - 1} onClick={() => placeField({ field }, activeStepId, activeStep.fields[index + 2]?.id)}>↓</button>
                    </div>
                  </li>
                );
              })}
            </ol>
            {selected && (
              <button className="builder__edit-shortcut" type="button" onClick={() => fieldLabelInput.current?.focus()}>
                Edit selected field
              </button>
            )}
            <div className="builder__drop" data-dragging={dragging || undefined} {...dropProps("append", activeStepId)}>
              {activeStep.fields.length ? "Drop a field here to append it" : "Drop a field here or choose one from the library"}
            </div>
          </section>

          <aside className="builder__panel builder__settings" aria-labelledby="settings-title">
            <h2 id="settings-title">Properties</h2>
            <label>Step title
              <input value={activeStep.label} onChange={(event) => {
                const label = event.target.value;
                setSteps(steps.map((step) => step.id === activeStepId ? { ...step, label } : step));
              }} />
            </label>
            <div className="builder__step-actions">
              <button type="button" aria-label="Move step left" disabled={activeIndex === 0} onClick={() => reorderStep(-1)}>←</button>
              <button type="button" aria-label="Move step right" disabled={activeIndex === steps.length - 1} onClick={() => reorderStep(1)}>→</button>
              <button type="button" className="builder__remove" disabled={steps.length === 1} onClick={removeStep}>Remove step</button>
            </div>
            <label>Step indicator
              <select value={variant} onChange={(event) => updateDraft({ ...draft, variant: event.target.value as StepIndicatorVariant })}>
                <option value="numbered">Numbered</option>
                <option value="progress">Progress</option>
                <option value="compact">Compact</option>
                <option value="vertical">Vertical</option>
              </select>
            </label>

            <div className="builder__field-settings">
              <h3>Field settings</h3>
              {selected ? (
                <>
                  <label>Label<input ref={fieldLabelInput} value={selected.label} onChange={(event) => updateField({ label: event.target.value })} /></label>
                  <label>Field name<input value={selected.name} onChange={(event) => updateField({ name: event.target.value })} /></label>
                  <label>Help text<input value={selected.helperText} onChange={(event) => updateField({ helperText: event.target.value })} /></label>
                  {hasChoices(selected.kind) && (
                    <label>Options, one per line<textarea rows={3} value={selected.choices} onChange={(event) => updateField({ choices: event.target.value })} /></label>
                  )}
                  <label className="builder__checkbox"><input type="checkbox" checked={selected.required} onChange={(event) => updateField({ required: event.target.checked })} /> Required</label>
                  {steps.length > 1 && (
                    <label>Move to step
                      <select value={activeStepId} onChange={(event) => placeField({ field: selected }, event.target.value)}>
                        {steps.map((step) => <option key={step.id} value={step.id}>{step.label || "Untitled step"}</option>)}
                      </select>
                    </label>
                  )}
                  <button type="button" className="builder__remove" onClick={() => removeField(selected)}>Remove field</button>
                </>
              ) : <p>Select a field to edit its label, validation, and options.</p>}
            </div>
          </aside>
        </div>
      ) : !canRun ? (
        <section className="builder__empty">
          <h2>Finish your form design</h2>
          <p>{invalidStep ? "Give every step a title." : invalidField ? fieldProblem(invalidField, fields) : "Add at least one field to start."}</p>
          <button type="button" onClick={() => {
            if (invalidStep) selectStep(invalidStep.id);
            else if (invalidField) {
              const step = steps.find(({ fields: stepFields }) => stepFields.includes(invalidField));
              if (step) setActiveStepId(step.id);
              setSelectedId(invalidField.id);
            }
            setView("Design");
          }}>Back to design</button>
        </section>
      ) : view === "Preview" ? (
        active && <PreviewFrame><FormPreview steps={steps} variant={variant} /></PreviewFrame>
      ) : (
        <CodePanel title="CustomForm.tsx" code={buildSnippet(steps, variant)} id="builder-code-title" />
      )}
    </main>
  );
}
