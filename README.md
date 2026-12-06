# Formik Stepper v3

Build multi-step Formik forms with validation, conditional navigation, and accessible default controls.

## Playground and form builder

Run `yarn docs:dev` to open the development workbench. The **Playground** lets you try indicator styles, themes, validation, and workflow examples. Open **Form builder** to arrange fields across steps, configure their properties, and test the result with the real Formik Stepper. Use **Code** to copy the generated React component.

Start with a blank form or load a template. Add and move fields using buttons and menus or drag and drop. Builder edits save to local storage in the current browser. The preview width selector lets you check the form at phone and tablet widths, and the code panel can copy or download the generated TSX.

## Installation

Install the v3 prerelease from the npm `next` channel with React 18 or 19, matching React DOM, and Formik 2.4.

Using npm:

```bash
npm install formik-stepper@next formik@^2.4.6
```

Using yarn:

```bash
yarn add formik-stepper@next formik@^2.4.6
```

### Style

Import the necessary styles:

```jsx
import "formik-stepper/styles.css";
```

The default indicator appears when the form has multiple steps. A successful submission displays a completion screen. See the [v2 migration guide](https://github.com/Riyad-Arafat/formik-stepper/blob/master/docs/v3-migration.md) for the upgrade steps.

### FormikStepper Props

| Property          | Type    | Default Value | Description                                        |
| ----------------- | ------- | ------------- | -------------------------------------------------- |
| `Formik ...Props` | Various | N/A           | [Formik Props](https://formik.org/docs/api/formik) |
| `withStepperLine` | Boolean | `true`        | Pass `false` to hide the indicator                      |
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
| `id`     | String         | Required      | Stable, unique identifier within the workflow |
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
