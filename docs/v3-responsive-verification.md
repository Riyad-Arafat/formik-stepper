# v3 Responsive Verification

Verified on October 2, 2026 against the standalone `docs/playground` workbench.

## Viewport matrix

| Viewport | Layout observed | Document overflow | Unsafe contained overflow | Undersized interactive targets |
| --- | --- | ---: | ---: | ---: |
| 375 x 1200 | Single-column configuration and specimen | 0 px | 0 | 0 |
| 768 x 1200 | Stacked workbench with full-width controls | 0 px | 0 | 0 |
| 1024 x 1200 | Split configuration and live specimen | 0 px | 0 | 0 |
| 1440 x 1200 | Expanded split workbench | 0 px | 0 | 0 |

## Checks performed

1. Captured and visually inspected the live workbench at every planned width.
2. Confirmed `documentElement.scrollWidth` equals its viewport width at every breakpoint.
3. Checked visible descendants for bounds outside the viewport. Long generated-code lines remain intentionally contained by the code panel's internal horizontal scroller.
4. Measured visible buttons, links, form controls, and label-backed checkbox/radio targets against the 44 px minimum.
5. Increased the password visibility control, copy-code action, and workbench brand-link hit areas after the first audit found targets below that minimum.

## Result

The responsive visual gate passes for the planned viewport matrix. Manual keyboard and screen-reader verification remains a separate release gate.


## Pre-release browser recheck on December 6, 2026

Headless Chrome 158.0.8127.108 reported no document overflow at the four viewport widths above. Screenshots covered all four indicator variants, validation, pending navigation, a transition failure, an empty workflow, completion, and the workflow gallery examples.

At 375 px and 768 px, doubling computed font sizes in the browser preserved document width. The 375 px validation screenshot showed readable error links and a visible focus outline. Chrome emulation activated forced colors and reduced motion, and the focused Next button retained an outline.

Keyboard activation moved focus from every account error-summary link to its field. Retry advanced after an asynchronous failure. Dismiss returned focus to Next after the pending transition disabled it. These checks were recorded before the [stable 3.0.0 release](https://github.com/Riyad-Arafat/formik-stepper/releases/tag/v3.0.0). Manual VoiceOver and NVDA results are still undocumented.
