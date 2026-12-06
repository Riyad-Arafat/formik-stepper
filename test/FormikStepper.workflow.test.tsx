import React from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field, type FieldProps } from "formik";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FormikStep } from "../src/fromikForm/FormikStep";
import { FormikStepper } from "../src/fromikForm/FormikStepper";
import { NavigationRenderProps, StepperDraftAdapter } from "../src/fromikForm/types";

afterEach(cleanup);

describe("FormikStepper v3 workflow behavior", () => {
  it("blocks navigation and marks a nested array field as touched", async () => {
    render(
      <FormikStepper
        initialValues={{ addresses: [{ city: "" }] }}
        onSubmit={vi.fn()}
        validate={() => ({ addresses: [{ city: "Enter a city" }] })}
      >
        <FormikStep id="address">
          <Field name="addresses[0].city">
            {({ field, meta }: FieldProps<string>) => (
              <input {...field} aria-label="City" aria-invalid={meta.touched && !!meta.error} />
            )}
          </Field>
        </FormikStep>
        <FormikStep id="review">Review step</FormikStep>
      </FormikStepper>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByRole("link", { name: "Enter a city" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "City" }).getAttribute("aria-invalid")).toBe("true");
    expect(screen.queryByText("Review step")).toBeNull();
  });

  it("shares guarded navigation with buttons outside the form", async () => {
    const navigation = React.createRef<NavigationRenderProps>();
    const beforePrevious = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <>
        <button type="button" onClick={() => navigation.current?.onPrevious()}>
          External back
        </button>
        <button type="button" onClick={() => navigation.current?.onNext()}>
          External next
        </button>
        <button type="button" onClick={() => navigation.current?.onSubmit()}>
          External submit
        </button>
        <FormikStepper
          initialValues={{ email: "" }}
          validate={({ email }) => email ? {} : { email: "Enter an email" }}
          onSubmit={onSubmit}
          beforePrevious={beforePrevious}
          navigationRef={navigation}
          hideDefaultButtons
        >
          <FormikStep id="details">
            <Field name="email" aria-label="Email" />
          </FormikStep>
          <FormikStep id="review">Review order</FormikStep>
        </FormikStepper>
      </>,
    );

    expect(screen.queryByRole("button", { name: "Next", exact: true })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "External next" }));
    expect(await screen.findByRole("link", { name: "Enter an email" })).toBeTruthy();

    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "test@example.com");
    await userEvent.click(screen.getByRole("button", { name: "External next" }));
    expect(await screen.findByText("Review order")).toBeTruthy();
    expect(navigation.current?.isLastStep).toBe(true);
    expect(screen.queryByRole("button", { name: "Prev", exact: true })).toBeNull();
    expect(screen.queryByRole("button", { name: "Submit", exact: true })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "External back" }));
    expect(beforePrevious).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Review order")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "External back" }));
    expect(await screen.findByRole("textbox", { name: "Email" })).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "External next" }));
    await userEvent.click(screen.getByRole("button", { name: "External submit" }));
    expect(await screen.findByRole("heading", { name: "Completed" })).toBeTruthy();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(navigation.current).toBeNull();
  });

  it("keeps the form open when Formik blocks submission", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <FormikStepper
        initialValues={{ email: "" }}
        onSubmit={onSubmit}
        validate={() => ({ email: "Enter an email" })}
      >
        <FormikStep id="review">Review step</FormikStep>
      </FormikStepper>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Submit" })).toHaveProperty("disabled", false));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.queryByText("Completed")).toBeNull();
    expect(screen.getByText("Review step")).toBeTruthy();
  });

  it("shows completion only after submission resolves", async () => {
    let finishSubmission: () => void = () => undefined;
    const onSubmit = vi.fn(
      () => new Promise<void>((resolve) => (finishSubmission = resolve)),
    );

    const { container } = render(
      <FormikStepper initialValues={{}} onSubmit={onSubmit}>
        <FormikStep id="first" label="First">First step</FormikStep>
        <FormikStep id="review" label="Review">Review step</FormikStep>
      </FormikStepper>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(screen.getByRole("status").textContent).toContain("Working");
    expect(screen.queryByText("Completed")).toBeNull();

    await act(async () => finishSubmission());

    expect((await screen.findByRole("status")).textContent).toContain(
      "submitted successfully",
    );
    expect(container.querySelectorAll(".complete-step")).toHaveLength(2);
  });

  it("keeps the final step available when submission fails", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("Submission unavailable"))
      .mockResolvedValueOnce(undefined);

    render(
      <FormikStepper initialValues={{}} onSubmit={onSubmit}>
        <FormikStep id="review">Review step</FormikStep>
      </FormikStepper>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Submission unavailable",
    );
    expect(screen.getByText("Review step")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect((await screen.findByRole("status")).textContent).toContain(
      "submitted successfully",
    );
  });

  it("renders a safe empty state when no steps are available", () => {
    render(
      <FormikStepper initialValues={{}} onSubmit={vi.fn()}>
        {null}
      </FormikStepper>,
    );

    expect(screen.getByRole("status").textContent).toContain(
      "No steps are available",
    );
  });

  it("preserves values and retries a failed async guard", async () => {
    const beforeNext = vi
      .fn()
      .mockRejectedValueOnce(new Error("Connection unavailable"))
      .mockResolvedValueOnce(true);

    render(
      <FormikStepper initialValues={{ name: "" }} onSubmit={vi.fn()} beforeNext={beforeNext}>
        <FormikStep id="first">
          <label htmlFor="name">Name</label>
          <Field id="name" name="name" />
        </FormikStep>
        <FormikStep id="second">Second step</FormikStep>
      </FormikStepper>
    );

    const name = screen.getByLabelText("Name");
    await userEvent.type(name, "Riyad");
    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(
      "Connection unavailable",
    );
    expect(document.activeElement).toBe(alert);
    expect(document.querySelector(".fs-transition-error")).toBeTruthy();
    expect((name as HTMLInputElement).value).toBe("Riyad");

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Second step")).toBeTruthy();
    expect(beforeNext).toHaveBeenCalledTimes(2);
  });

  it("restores focus to the triggering action after dismissing a transition failure", async () => {
    let rejectTransition: (error: Error) => void = () => undefined;
    const beforeNext = vi.fn(
      () => new Promise<boolean>((_resolve, reject) => { rejectTransition = reject; }),
    );

    render(
      <FormikStepper
        initialValues={{}}
        onSubmit={vi.fn()}
        beforeNext={beforeNext}
      >
        <FormikStep id="first">First step</FormikStep>
        <FormikStep id="second">Second step</FormikStep>
      </FormikStepper>,
    );

    const next = screen.getByRole("button", { name: "Next" });
    await userEvent.click(next);
    await waitFor(() => expect(beforeNext).toHaveBeenCalledTimes(1));
    next.blur();
    await act(async () => rejectTransition(new Error("Try again later")));
    const alert = await screen.findByRole("alert");

    expect(document.activeElement).toBe(alert);
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(beforeNext).toHaveBeenCalledTimes(2));
    await act(async () => rejectTransition(new Error("Still unavailable")));
    await userEvent.click(await screen.findByRole("button", { name: "Dismiss" }));
    expect(document.activeElement).toBe(next);
  });

  it("uses the active step schema instead of the top-level validator", async () => {
    const validate = vi.fn(() => ({ future: "Future step error" }));
    const validationSchema = {
      validate: vi.fn().mockRejectedValue({
        name: "ValidationError",
        inner: [{ path: "email", message: "Email is required" }],
      }),
    };

    render(
      <FormikStepper initialValues={{ email: "" }} onSubmit={vi.fn()} validate={validate}>
        <FormikStep id="account" validationSchema={validationSchema}>
          <input name="email" aria-label="Email" />
        </FormikStep>
        <FormikStep id="future">Future step</FormikStep>
      </FormikStepper>
    );

    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(validationSchema.validate).toHaveBeenCalledTimes(1);
    expect(validate).not.toHaveBeenCalled();
    expect((await screen.findByRole("alert")).textContent).toContain(
      "Email is required",
    );
  });

  it("suppresses duplicate transitions while an async guard is pending", async () => {
    let allowTransition: (allowed: boolean) => void = () => undefined;
    const beforeNext = vi.fn(
      () => new Promise<boolean>((resolve) => (allowTransition = resolve))
    );

    render(
      <FormikStepper initialValues={{}} onSubmit={vi.fn()} beforeNext={beforeNext}>
        <FormikStep id="first">First step</FormikStep>
        <FormikStep id="second">Second step</FormikStep>
      </FormikStepper>
    );

    const next = screen.getByRole("button", { name: "Next" });
    fireEvent.click(next);
    fireEvent.click(next);

    await waitFor(() => expect(beforeNext).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("status").textContent).toContain("Working");
    expect(next.getAttribute("aria-busy")).toBe("true");
    await act(async () => allowTransition(true));
    expect(await screen.findByText("Second step")).toBeTruthy();
  });

  it("branches to a stable step selected from Formik values", async () => {
    render(
      <FormikStepper
        initialValues={{ skipAddress: true }}
        onSubmit={vi.fn()}
        nextStepId={(values) => (values.skipAddress ? "review" : undefined)}
      >
        <FormikStep id="account">Account step</FormikStep>
        <FormikStep id="address">Address step</FormikStep>
        <FormikStep id="review">Review step</FormikStep>
      </FormikStepper>
    );

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Review step")).toBeTruthy();
  });

  it("focuses an active-step error summary after failed validation", async () => {
    render(
      <FormikStepper
        initialValues={{ email: "" }}
        onSubmit={vi.fn()}
        validate={() => ({ email: "Enter an email address" })}
      >
        <FormikStep id="account">
          <input name="email" aria-label="Email" />
        </FormikStep>
        <FormikStep id="done">Done</FormikStep>
      </FormikStepper>
    );

    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    const summary = await screen.findByRole("alert");
    expect(summary.classList.contains("fs-error-summary")).toBe(true);
    expect(screen.getByRole("status").textContent).toContain(
      "1 validation error on step 1 of 2",
    );
    expect(summary.textContent).toContain("Enter an email address");
    expect(document.activeElement).toBe(summary);
    expect(screen.getByLabelText("Email")).toBeTruthy();

    await userEvent.click(
      screen.getByRole("link", { name: "Enter an email address" }),
    );
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });

  it("restores a valid draft and saves subsequent state", async () => {
    const adapter: StepperDraftAdapter = {
      load: vi.fn(() => ({ activeStepId: "second", values: { name: "Riyad" } })),
      save: vi.fn(),
    };

    render(
      <FormikStepper initialValues={{ name: "" }} onSubmit={vi.fn()} draftAdapter={adapter}>
        <FormikStep id="first">First step</FormikStep>
        <FormikStep id="second">Second step</FormikStep>
      </FormikStepper>
    );

    expect(screen.getByText("Second step")).toBeTruthy();
    await waitFor(() =>
      expect(adapter.save).toHaveBeenCalledWith({
        activeStepId: "second",
        values: { name: "Riyad" },
      })
    );
  });

  it("falls back to the first step for a stale draft step id", () => {
    const adapter: StepperDraftAdapter = {
      load: () => ({ activeStepId: "removed", values: {} }),
      save: vi.fn(),
    };

    render(
      <FormikStepper initialValues={{}} onSubmit={vi.fn()} draftAdapter={adapter}>
        <FormikStep id="first">First step</FormikStep>
        <FormikStep id="second">Second step</FormikStep>
      </FormikStepper>
    );

    expect(screen.getByText("First step")).toBeTruthy();
  });
});
