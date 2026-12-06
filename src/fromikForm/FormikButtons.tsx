import React, { useCallback, useMemo, useState } from "react";
import {
  FormikValues,
  useFormikContext,
  validateYupSchema,
  yupToFormErrors,
} from "formik";
import {
  FormikButtonsProps,
  NavigationRenderProps,
  StepTransitionFailure,
  StepTransitionGuard,
  TransitionErrorRenderProps,
} from "./types.ts";
import { getStepValidationErrors } from "./utils.ts";

class TransitionLock {
  private active = false;

  acquire() {
    if (this.active) return false;
    this.active = true;
    return true;
  }

  release() {
    this.active = false;
  }
}

/**
 * Captures focus before pending navigation can disable the active control.
 *
 * @returns The focused HTML element, or null when no document or HTML element is available.
 */
const getFocusedElement = () =>
  typeof document !== "undefined" && document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null;

interface DefaultTransitionErrorProps extends TransitionErrorRenderProps {
  isPending: boolean;
}

const DefaultTransitionError = ({
  failure,
  retry,
  dismiss,
  isPending,
}: DefaultTransitionErrorProps) => {
  const alertRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    alertRef.current?.focus();
  }, []);

  return (
    <div
      className="fs-transition-error"
      role="alert"
      tabIndex={-1}
      ref={alertRef}
    >
      <p className="fs-transition-error__message">{failure.message}</p>
      <div className="fs-transition-error__actions">
        <button
          type="button"
          className="formik-s-btn formik-s-btn--primary"
          onClick={retry}
          disabled={isPending}
        >
          Retry
        </button>
        <button
          type="button"
          className="formik-s-btn formik-s-btn--secondary"
          onClick={dismiss}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};

export const FormikButtons = ({
  step,
  goToStep,
  childrenLength,
  nextButton,
  prevButton,
  submitButton,
  currentStep,
  currentStepId,
  stepValidationSchema,
  targetNextStepId,
  previousStepId,
  beforeNext,
  beforePrevious,
  onValidationFailure,
  onTransitionPendingChange,
  navigationRef,
  hideDefaultButtons,
  renderNavigation,
  onTransitionError,
  renderTransitionError,
}: FormikButtonsProps) => {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [failedAction, setFailedAction] = useState<{
    failure: StepTransitionFailure;
    submit: boolean;
    trigger: HTMLElement | null;
  } | null>(null);
  const transitionLock = useMemo(() => new TransitionLock(), []);
  const {
    validateForm,
    setFieldTouched,
    setErrors,
    submitForm,
    isSubmitting: submitting,
    values,
  } = useFormikContext<FormikValues>();

  const validateCurrentStep = useCallback(async () => {
    if (!stepValidationSchema) return validateForm();

    const schema =
      typeof stepValidationSchema === "function"
        ? stepValidationSchema(values)
        : stepValidationSchema;

    try {
      await validateYupSchema(values, schema);
      setErrors({});
      return {};
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        error.name === "ValidationError"
      ) {
        const errors = yupToFormErrors<FormikValues>(error);
        setErrors(errors);
        return errors;
      }
      throw error;
    }
  }, [setErrors, stepValidationSchema, validateForm, values]);

  /**
   * Stores a failed action so it can be retried or dismissed.
   *
   * @param error - Rejection or exception from the transition attempt.
   * @param direction - Direction requested by the action.
   * @param nextStepId - Step the action attempted to reach.
   * @param trigger - Element to focus when the user dismisses the failure.
   * @param submit - Whether retry should submit the form. Defaults to false.
   */
  const recordFailure = useCallback(
    (
      error: unknown,
      direction: "next" | "previous",
      nextStepId: string,
      trigger: HTMLElement | null,
      submit = false,
    ) => {
      const failure: StepTransitionFailure = {
        direction,
        currentStepId,
        nextStepId,
        values,
        error,
        message:
          error instanceof Error
            ? error.message
            : "The step could not be changed. Please try again.",
      };
      setFailedAction({ failure, submit, trigger });
      onTransitionError?.(failure);
    },
    [currentStepId, onTransitionError, values],
  );

  const runGuard = useCallback(
    async (
      guard: StepTransitionGuard | undefined,
      direction: "next" | "previous",
      targetStepId: string,
    ) => {
      if (!guard) return true;

      return (
        (await guard({
          direction,
          currentStepId,
          nextStepId: targetStepId,
          values,
        })) !== false
      );
    },
    [currentStepId, values],
  );

  /**
   * Validates the current step and performs the requested forward action.
   *
   * @param isLastStep - Whether to submit instead of moving to the next step.
   * @param trigger - Element that should regain focus if the user dismisses a failure.
   * @returns A promise that resolves after validation and the transition attempt finish.
   */
  const onValidate = useCallback(
    async (isLastStep: boolean, trigger = getFocusedElement()) => {
      if (submitting || !transitionLock.acquire()) return;

      setIsTransitioning(true);
      setFailedAction(null);
      try {
        const errors = await validateCurrentStep();
        const stepErrors = getStepValidationErrors(errors, currentStep);
        for (const { field } of stepErrors) {
          void setFieldTouched(field, true, false);
        }
        onValidationFailure?.(stepErrors);
        if (stepErrors.length > 0) return;

        if (isLastStep) {
          await submitForm();
        } else if (
          targetNextStepId &&
          (await runGuard(beforeNext, "next", targetNextStepId))
        ) {
          goToStep(targetNextStepId);
        }
      } catch (error) {
        recordFailure(
          error,
          "next",
          targetNextStepId ?? currentStepId,
          trigger,
          isLastStep,
        );
      } finally {
        transitionLock.release();
        setIsTransitioning(false);
      }
    },
    [
      beforeNext,
      currentStep,
      currentStepId,
      targetNextStepId,
      onValidationFailure,
      recordFailure,
      runGuard,
      setFieldTouched,
      goToStep,
      submitForm,
      submitting,
      transitionLock,
      validateCurrentStep,
    ],
  );

  /**
   * Attempts backward navigation using the configured transition guard.
   *
   * @param trigger - Element that should regain focus if the user dismisses a failure.
   * @returns A promise that resolves after the transition attempt finishes.
   */
  const navigatePrevious = useCallback(async (trigger = getFocusedElement()) => {
    if (submitting || !previousStepId || !transitionLock.acquire()) return;

    setIsTransitioning(true);
    setFailedAction(null);
    try {
      if (await runGuard(beforePrevious, "previous", previousStepId)) {
        goToStep(previousStepId);
      }
    } catch (error) {
      recordFailure(error, "previous", previousStepId, trigger);
    } finally {
      transitionLock.release();
      setIsTransitioning(false);
    }
  }, [
    beforePrevious,
    goToStep,
    previousStepId,
    runGuard,
    recordFailure,
    submitting,
    transitionLock,
  ]);

  const isPending = isTransitioning || submitting;
  const onNext = useCallback(() => onValidate(false), [onValidate]);
  const onPrev = useCallback(() => navigatePrevious(), [navigatePrevious]);
  const onSubmit = useCallback(() => onValidate(true), [onValidate]);
  const dismissFailure = useCallback(() => {
    const trigger = failedAction?.trigger;
    setFailedAction(null);
    trigger?.focus();
  }, [failedAction]);
  const retryFailure = useCallback(async () => {
    if (!failedAction) return;
    const { direction } = failedAction.failure;
    const { submit, trigger } = failedAction;
    if (direction === "previous") await navigatePrevious(trigger);
    else await onValidate(submit, trigger);
  }, [failedAction, navigatePrevious, onValidate]);

  React.useEffect(() => {
    onTransitionPendingChange?.(isPending);
  }, [isPending, onTransitionPendingChange]);

  const navigationActions = useMemo<NavigationRenderProps>(
    () => ({
      isFirstStep: step === 0,
      isLastStep: step === childrenLength - 1,
      isPending,
      onNext,
      onPrevious: onPrev,
      onSubmit,
    }),
    [step, childrenLength, isPending, onNext, onPrev, onSubmit],
  );
  React.useImperativeHandle(navigationRef, () => navigationActions, [navigationActions]);

  const navigation = useMemo(() => {
    if (renderNavigation) return renderNavigation(navigationActions);
    if (hideDefaultButtons) return null;

    return (
      <div className="fs-navigation">
        {isPending && (
          <span className="fs-navigation__status" aria-hidden="true">
            Working…
          </span>
        )}
        {step > 0 && (
          <button
            type="button"
            className="formik-s-btn formik-s-btn--secondary"
            onClick={onPrev}
            disabled={isPending}
            aria-busy={isPending || undefined}
            style={prevButton?.style}
          >
            {prevButton?.label || "Prev"}
          </button>
        )}
        {step < childrenLength - 1 && (
          <button
            type="button"
            className="formik-s-btn formik-s-btn--primary"
            onClick={onNext}
            disabled={isPending}
            aria-busy={isPending || undefined}
            style={{
              ...nextButton?.style,
            }}
          >
            {nextButton?.label || "Next"}
          </button>
        )}
        {(step === childrenLength - 1 || childrenLength === 1) && (
          <button
            type="button"
            className="formik-s-btn formik-s-btn--primary"
            style={{
              ...submitButton?.style,
            }}
            disabled={isPending}
            aria-busy={isPending || undefined}
            onClick={onSubmit}
          >
            {submitButton?.label || "Submit"}
          </button>
        )}
      </div>
    );
  }, [
    childrenLength,
    hideDefaultButtons,
    isPending,
    navigationActions,
    nextButton?.label,
    nextButton?.style,
    onPrev,
    onNext,
    onSubmit,
    prevButton?.label,
    prevButton?.style,
    step,
    submitButton?.label,
    submitButton?.style,
    renderNavigation,
  ]);
  const transitionError = failedAction
    ? renderTransitionError?.({
        failure: failedAction.failure,
        retry: retryFailure,
        dismiss: dismissFailure,
      }) ?? (
        <DefaultTransitionError
          failure={failedAction.failure}
          retry={retryFailure}
          dismiss={dismissFailure}
          isPending={isPending}
        />
      )
    : null;

  return (
    <>
      {transitionError}
      {navigation}
    </>
  );
};

FormikButtons.displayName = "FormikButtons";

export default React.memo(FormikButtons);
