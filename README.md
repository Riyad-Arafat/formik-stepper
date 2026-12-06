# Formik Stepper v3

`formik-stepper` is a React and TypeScript library for building multi-step Formik forms. It supports per-step validation, conditional navigation, accessible field controls, and opt-in draft persistence for workflows such as checkout, onboarding, and applications.

[**Explore the live playground**](https://riyad-arafat.github.io/formik-stepper/) to try multi-step forms, experiment with themes and validation, or build your own form and export the React code.

[Formik Stepper 3.0.0](https://www.npmjs.com/package/formik-stepper/v/3.0.0) is the stable v3 release. It supports React 18 and 19 and Formik ^2.4.6. See the [v3 migration guide](https://github.com/Riyad-Arafat/formik-stepper/blob/master/docs/v3-migration.md), [field reference](https://github.com/Riyad-Arafat/formik-stepper/blob/master/docs/v3-fields.md), and [plain-text documentation index](https://raw.githubusercontent.com/Riyad-Arafat/formik-stepper/master/llms.txt).

## Playground and form builder

Open the [form builder](https://riyad-arafat.github.io/formik-stepper/#builder) to arrange fields across steps, configure their properties, and test the result with Formik Stepper. Use **Code** to copy the generated React component. For local development, run `yarn docs:dev`.

Start with a blank form or load a template. Add and move fields using buttons and menus or drag and drop. Builder edits save to local storage in the current browser. The preview width selector lets you check the form at phone and tablet widths, and the code panel can copy or download the generated TSX.

### Publish the playground

In GitHub, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The **Deploy playground to GitHub Pages** workflow builds `docs-dist/` and deploys it on pushes to `master`. You can also run it manually from `master`. The deployment job reports the public URL.

## Installation

Install stable v3 with React 18 or 19, matching React DOM, and Formik `^2.4.6`. If you are upgrading from 2.2.5, follow the [v2-to-v3 migration guide](https://github.com/Riyad-Arafat/formik-stepper/blob/master/docs/v3-migration.md).

Using npm:

```bash
npm install formik-stepper
```

npm 7 and newer install compatible peer dependencies automatically. With Yarn, add Formik to your app if it doesn't already provide a compatible version.

Using Yarn:

```bash
yarn add formik-stepper formik@^2.4.6
```

## Two-step example

```tsx
import { FormikStep, FormikStepper, InputField } from "formik-stepper";
import type { FormikStepperProps } from "formik-stepper";
import "formik-stepper/styles.css";

export function ContactForm({
  onSubmit,
}: {
  onSubmit: FormikStepperProps["onSubmit"];
}) {
  return (
    <FormikStepper
      initialValues={{ fullName: "", email: "" }}
      validate={({ fullName, email }) => ({
        ...(!fullName?.trim() && { fullName: "Enter your name." }),
        ...(!email?.includes("@") && { email: "Enter a valid email address." }),
      })}
      onSubmit={onSubmit}
    >
      <FormikStep id="name" label="Name">
        <InputField name="fullName" label="Full name" required />
      </FormikStep>
      <FormikStep id="contact" label="Contact">
        <InputField name="email" label="Email" type="email" required />
      </FormikStep>
    </FormikStepper>
  );
}
```

Give each step a unique, stable ID. The default indicator appears when the form has multiple steps, and a successful submission displays a completion screen.

## Package entry points

| Import                        | Use                                                                          |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `formik-stepper`              | Default components, built-in fields, and workflow utilities                  |
| `formik-stepper/default`      | Default stepper and field components                                         |
| `formik-stepper/core`         | Headless state with `StepperProvider` and `useStepper`                       |
| `formik-stepper/persistence`  | Opt-in draft persistence with a consumer-owned adapter                       |
| `formik-stepper/styles.css`   | Styles for the default stepper and fields                                    |
| `formik-stepper/fields/input` | Direct field import, with other field subpaths listed in the field reference |

## API reference

### FormikStepper Props

| Property          | Type    | Default Value | Description                                        |
| ----------------- | ------- | ------------- | -------------------------------------------------- |
| `Formik ...Props` | Various | N/A           | [Formik Props](https://formik.org/docs/api/formik) |
| `withStepperLine` | Boolean | `true`        | Pass `false` to hide the indicator                 |
| `nextButton`      | Object  | N/A           | [Button Props](#button-props)                      |
| `prevButton`      | Object  | N/A           | [Button Props](#button-props)                      |
| `submitButton`    | Object  | N/A           | [Button Props](#button-props)                      |

### Custom navigation

Set `hideDefaultButtons` to hide the built-in controls. Pass a
`navigationRef` to call `onNext`, `onPrevious`, or `onSubmit` from
outside the form. The actions use the same validation and transition guards
as the built-in controls. In TypeScript, type the ref as
`useRef<NavigationRenderProps>(null)`, with `NavigationRenderProps` imported
from `formik-stepper`.

```jsx
import { useRef } from "react";
import { FormikStep, FormikStepper } from "formik-stepper";

function Checkout({ saveOrder }) {
  const navigation = useRef(null);

  return (
    <>
      <FormikStepper
        initialValues={{}}
        onSubmit={saveOrder}
        navigationRef={navigation}
        hideDefaultButtons
      >
        <FormikStep id="details">Order details</FormikStep>
        <FormikStep id="review">Review order</FormikStep>
      </FormikStepper>

      <button type="button" onClick={() => navigation.current?.onPrevious()}>
        Back
      </button>
      <button
        type="button"
        onClick={() => {
          const actions = navigation.current;
          if (!actions || actions.isPending) return;

          return actions.isLastStep ? actions.onSubmit() : actions.onNext();
        }}
      >
        Continue
      </button>
    </>
  );
}
```

Read `navigation.current` when calling an action to get the current step.
The ref is null before mounting, when there are no steps, and after completion.
Use `renderNavigation` to render custom controls in the built-in footer position
and receive navigation state as render props.

### FormikStep Props

| Property | Type           | Default Value | Description                                                     |
| -------- | -------------- | ------------- | --------------------------------------------------------------- |
| `id`     | String         | Required      | Stable, unique identifier within the workflow                   |
| `label`  | React node     | N/A           | The text label of the step                                      |
| `icon`   | JSX Element    | Step Number   | Icon to display in the step circle                              |
| `style`  | CSS Properties | N/A           | [CSS Properties](https://www.w3schools.com/react/react_css.asp) |

### Button Props

| Property | Type           | Default Value | Description                                                     |
| -------- | -------------- | ------------- | --------------------------------------------------------------- |
| `label`  | String         | N/A           | The text label of the button                                    |
| `style`  | CSS Properties | N/A           | [CSS Properties](https://www.w3schools.com/react/react_css.asp) |

### InputField Props

Use `type="number"` for a numeric input. Formik stores numeric entries as numbers and uses `""` when the input is cleared.

```jsx
<InputField name="quantity" label="Quantity" type="number" min={0} step={0.5} />
```

| Property      | Type        | Default Value    | Description                                                      |
| ------------- | ----------- | ---------------- | ---------------------------------------------------------------- |
| `type`        | String      | `text`           | [Input Types](https://www.w3schools.com/tags/att_input_type.asp) |
| `label`       | String      | N/A              | The text label of the input field                                |
| `placeholder` | String      | Value of `label` | The text placeholder of the input field                          |
| `floating`    | Boolean     | `false`          | Enable floating input style                                      |
| `component`   | JSX Element | `null`           | Custom input component                                           |
