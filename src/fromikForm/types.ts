import {
  FormikConfig,
  FormikValues,
} from "formik";
import React from "react";

export type StepTransitionDirection = "next" | "previous";

export interface StepTransitionContext {
  direction: StepTransitionDirection;
  currentStepId: string;
  nextStepId: string;
  values: FormikValues;
}

export interface StepTransitionFailure extends StepTransitionContext {
  error: unknown;
  message: string;
}

/** Return false to stop navigation. Guards may perform asynchronous work. */
export type StepTransitionGuard = (
  context: StepTransitionContext
) => boolean | Promise<boolean>;

export type StepValidationSchema =
  | unknown
  | ((values: FormikValues) => unknown);

export interface StepValidationError {
  field: string;
  message: string;
}

export type StepStatus =
  | "upcoming"
  | "current"
  | "complete"
  | "error"
  | "blocked";

export type StepIndicatorVariant =
  | "numbered"
  | "progress"
  | "compact"
  | "vertical";

export interface StepRenderItem {
  id: string;
  label?: React.ReactNode;
  status: StepStatus;
}

export interface StepIndicatorRenderProps {
  activeStepId: string;
  activeStepIndex: number;
  steps: readonly StepRenderItem[];
}

export interface ErrorSummaryRenderProps {
  errors: readonly StepValidationError[];
}

export interface NavigationRenderProps {
  isFirstStep: boolean;
  isLastStep: boolean;
  isPending: boolean;
  onNext: () => Promise<void>;
  onPrevious: () => Promise<void>;
  onSubmit: () => Promise<void>;
}

export interface TransitionErrorRenderProps {
  failure: StepTransitionFailure;
  retry: () => Promise<void>;
  dismiss: () => void;
}

export interface CompletionRenderProps {
  values: FormikValues;
}

export interface StepperDraft {
  activeStepId?: string;
  values: FormikValues;
}

/** An explicit persistence boundary; the library never writes browser storage by itself. */
export interface StepperDraftAdapter {
  load: () => StepperDraft | null;
  save: (draft: StepperDraft) => void;
}

export interface FormikStepperProps extends FormikConfig<FormikValues> {
  /** Adds a class to the generated form wrapper for scoped themes. */
  formClassName?: string;
  /** Adds form-wrapper styles, including consumer-defined CSS custom properties. */
  formStyle?: React.CSSProperties;
  /** The step shown when the stepper is uncontrolled. Defaults to the first step. */
  initialStepId?: string;
  /** Controls the currently visible step. */
  activeStepId?: string;
  /** Called after a valid step navigation request. */
  onStepChange?: (stepId: string) => void;
  /** Runs after current-step validation and before forward navigation. */
  beforeNext?: StepTransitionGuard;
  /** Runs before backward navigation. */
  beforePrevious?: StepTransitionGuard;
  /** Selects a conditional forward destination. Returning undefined keeps sequential navigation. */
  nextStepId?: (values: FormikValues) => string | undefined;
  /** Restores and saves draft state through a consumer-provided adapter. */
  draftAdapter?: StepperDraftAdapter;
  /** Replaces the default step indicator. */
  renderStepIndicator?: (props: StepIndicatorRenderProps) => React.ReactNode;
  /** Selects the default indicator layout. Defaults to `numbered`. */
  indicatorVariant?: StepIndicatorVariant;
  /** Adds a custom progress surface above the active step. */
  renderProgress?: (props: StepIndicatorRenderProps) => React.ReactNode;
  /** Replaces the default accessible validation summary. */
  renderErrorSummary?: (props: ErrorSummaryRenderProps) => React.ReactNode;
  /** Exposes guarded navigation while a step is active. */
  navigationRef?: React.Ref<NavigationRenderProps>;
  /** Hides the built-in Previous, Next, and Submit buttons. */
  hideDefaultButtons?: boolean;
  /** Replaces the default controls while retaining guarded navigation actions. */
  renderNavigation?: (props: NavigationRenderProps) => React.ReactNode;
  /** Called when validation, a guard, or submission throws during navigation. */
  onTransitionError?: (failure: StepTransitionFailure) => void;
  /** Replaces the default transition failure and retry surface. */
  renderTransitionError?: (props: TransitionErrorRenderProps) => React.ReactNode;
  /** Replaces the default success surface shown after submission resolves. */
  renderCompletion?: (props: CompletionRenderProps) => React.ReactNode;
  /** Replaces the default surface shown when no FormikStep children are available. */
  renderEmpty?: () => React.ReactNode;
  /** @deprecated Use `indicatorVariant`; pass false to hide the default indicator. */
  withStepperLine?: boolean;
  nextButton?: ButtonProps;
  prevButton?: ButtonProps;
  submitButton?: ButtonProps;
  children: React.ReactNode;
}

export interface FormikButtonsProps {
  step: number;
  childrenLength: number;
  nextButton?: ButtonProps;
  prevButton?: ButtonProps;
  submitButton?: ButtonProps;
  goToStep: (stepId: string) => void;
  currentStep: Exclude<React.ReactNode, boolean | null | undefined>;
  currentStepId: string;
  stepValidationSchema?: StepValidationSchema;
  targetNextStepId?: string;
  previousStepId?: string;
  beforeNext?: StepTransitionGuard;
  beforePrevious?: StepTransitionGuard;
  onValidationFailure?: (errors: StepValidationError[]) => void;
  onTransitionPendingChange?: (isPending: boolean) => void;
  navigationRef?: FormikStepperProps["navigationRef"];
  hideDefaultButtons?: boolean;
  renderNavigation?: (props: NavigationRenderProps) => React.ReactNode;
  onTransitionError?: (failure: StepTransitionFailure) => void;
  renderTransitionError?: (props: TransitionErrorRenderProps) => React.ReactNode;
  /** @deprecated Completion is managed by FormikStepper. */
  onSubmissionSuccess?: () => void;
}

type ButtonProps = {
  label?: string;
  style?: React.CSSProperties;
};

export interface FormikStepProps {
  /** A stable identifier used for navigation, branching, and state restoration. */
  id: string;
  /** A Yup-compatible schema used only while this step is active. */
  validationSchema?: StepValidationSchema;
  label?: React.ReactNode;
  icon?: ({ active, done }: { active: boolean; done: boolean }) => React.JSX.Element;
  style?: React.CSSProperties;
}
