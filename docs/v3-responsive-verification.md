# v3 Responsive Verification

Verified on October 2, 2026 against the standalone `docs/playground` workbench. The legacy `demos/` application remained unchanged.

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
