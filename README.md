# Introducing the Incredible React Formik Stepper Component!

Get ready to take your form-building game to the next level with this revolutionary React component. With its seamless integration with the powerful Formik library, you'll be building forms faster and more efficiently than ever before. But that's not all - our unique validationSchema functionality means that the component won't advance to the next step unless all entries are properly validated. It's like having a personal form-checker built right in!

And don't just take our word for it - check out the example below to see the full range of props and experience the magic of the React Formik Stepper Component for yourself.

## Installation

Using npm:

```bash
npm install formik-stepper
```

Using yarn:

```bash
yarn add formik-stepper
```

### Style

Import the necessary styles:

```jsx
import "formik-stepper/dist/style.css";
```

### FormikStepper Props

| Property          | Type    | Default Value | Description                                        |
| ----------------- | ------- | ------------- | -------------------------------------------------- |
| `Formik ...Props` | Various | N/A           | [Formik Props](https://formik.org/docs/api/formik) |
| `withStepperLine` | Boolean | `false`       | Show or hide the stepper line                      |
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
| `label`  | String         | N/A           | The text label of the step                                      |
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
