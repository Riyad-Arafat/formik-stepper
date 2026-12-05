import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { WorkflowExamples } from "../docs/playground/WorkflowExamples.tsx";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("playground workflow examples", () => {
  it("skips the optional team step on the personal branch", async () => {
    const user = userEvent.setup();
    render(<WorkflowExamples />);

    await user.click(screen.getByRole("button", { name: "Continue path" }));
    expect(screen.getByText("The selected path is ready to submit.")).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Team name" })).toBeNull();
  });

  it("exercises controlled navigation with custom render slots", async () => {
    const user = userEvent.setup();
    render(<WorkflowExamples />);

    await user.click(screen.getByRole("button", { name: "Controlled + slots" }));
    await user.click(screen.getByRole("button", { name: "Review profile" }));

    expect(screen.getByText(/parent currently controls/).textContent).toContain("review");
    expect(screen.getByRole("progressbar", { name: "Workflow progress" })).toBeTruthy();
  });

  it("retains entered values while retrying an asynchronous transition", async () => {
    const user = userEvent.setup();
    render(<WorkflowExamples />);

    await user.click(screen.getByRole("button", { name: "Async recovery" }));
    const input = screen.getByRole("textbox", { name: "Workspace name" }) as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "Retained workspace");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByText("The availability check timed out. Retry the check.");

    expect(input.value).toBe("Retained workspace");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("The async availability check passed.")).toBeTruthy();
  });

  it("restores a saved step through the explicit draft adapter", async () => {
    const user = userEvent.setup();
    render(<WorkflowExamples />);

    await user.click(screen.getByRole("button", { name: "Draft persistence" }));
    await user.type(screen.getByRole("textbox", { name: "Project name" }), "Atlas");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Remount now to verify step restoration.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Remount from draft" }));
    expect(screen.getByText("Remount now to verify step restoration.")).toBeTruthy();
  });

  it("shows custom empty and completion surfaces", async () => {
    const user = userEvent.setup();
    render(<WorkflowExamples />);

    await user.click(screen.getByRole("button", { name: "Empty + completion" }));
    expect(screen.getByText("No applicable steps")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Completion state" }));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Custom completion")).toBeTruthy();
    expect(screen.getByText("Submitted value: Ready")).toBeTruthy();
  });
});
