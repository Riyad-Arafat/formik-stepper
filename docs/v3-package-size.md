# Formik Stepper v3 Package-Size Baseline

This document compares the published v2.2.5 and v3.0.0 artifacts and records the v3 size budgets. Application bundle size depends on the imports and bundler.

## Measurement method

- v2 source: the `formik-stepper@2.2.5` tarball downloaded from npm.
- v3 source: the published [formik-stepper@3.0.0](https://www.npmjs.com/package/formik-stepper/v/3.0.0) tarball, verified against the release workflow artifact.
- Runtime JavaScript: the sum of all shipped `.js` files under `dist`.
- CSS: the sum of the concrete default field and stepper stylesheets. The 55-byte v3 aggregate `styles.css` file only contains two `@import` statements and is included in the displayed v3 CSS total.
- Package sizes: npm's packed and unpacked metadata.
- External peer dependencies such as React, React DOM, and Formik are excluded from both runtime totals.

The JavaScript totals are shipped-file measurements. Consumer bundlers may remove unused exports, combine chunks, and compress output differently.

## Baseline comparison

| Measurement | v2.2.5 | v3.0.0 | Change |
| --- | ---: | ---: | ---: |
| Packed npm tarball | 13,595 B | 24,316 B | +10,721 B (+78.9%) |
| Unpacked npm package | 53,905 B | 93,876 B | +39,971 B (+74.2%) |
| Default UI JavaScript footprint | 32,872 B | 33,333 B | +461 B (+1.4%) |
| All shipped JavaScript | 32,872 B | 34,511 B | +1,639 B (+5.0%) |
| Default CSS | 5,696 B | 24,068 B | +18,372 B (+322.5%) |
| Package entries | 43 | 52 | +9 |

The packed and unpacked package is larger because v3 publishes more declarations, seven direct field subpaths, richer default UI styles, and accessibility states. The default compatibility entry has a small shared-chunk overhead, while consumers can now import one field without loading every other default field.

CSS growth is intentional but should remain visible. The v3 styles cover semantic tokens, four indicator variants, validation and transition states, responsive rail behavior, 44px controls, completion and empty states, reduced motion, and forced-colors support. Consumers using only `formik-stepper/core` load none of this CSS automatically.

## v3 budgets

The repeatable `yarn test:package` check currently enforces:

| Budget | Current | Limit |
| --- | ---: | ---: |
| Default entry dependency closure | 33,333 B | 34,000 B |
| Largest direct field closure (`fields/select`) | 6,453 B | 7,000 B |
| `core.js` entry | 93 B | 512 B |

The size gate now measures consumer dependency closures instead of summing mutually exclusive entry shims. The default entry has 667 B of headroom, while every direct field must remain below 7 KB. The select entry is currently largest because its read-only mode reuses `InputField` in addition to React Select integration. All shipped JavaScript is still reported (34,511 B) but is not a consumer download path.

The core entry imports only the shared workflow context chunk and does not import the default UI, React Select, persistence implementation, or CSS. This is the primary size-sensitive path for custom interfaces.

## Release interpretation

- The v3 default experience ships more CSS in exchange for the planned state, responsive, theme, and accessibility coverage.
- The default compatibility footprint remains close to v2 while direct field imports provide substantially narrower paths.
- Headless consumers have a dedicated narrow entry and opt into styles explicitly.
- The React 18 and React 19 packed-consumer fixtures verify the measured artifact rather than repository source aliases.

Re-run the measurements before each release because chunk output and npm metadata can change with implementation or dependency updates.
