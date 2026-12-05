# Formik Stepper v3 Package-Size Baseline

This document records the initial v3 package budgets and compares them with the published `formik-stepper@2.2.5` artifact. It is a release reference, not a claim about the final application bundle produced by every consumer toolchain.

## Measurement method

- v2 source: the `formik-stepper@2.2.5` tarball downloaded from npm.
- v3 source: the local tarball produced by `npm pack --dry-run` after `yarn build`.
- Runtime JavaScript: the sum of all shipped `.js` files under `dist`.
- CSS: the sum of the concrete default field and stepper stylesheets. The 55-byte v3 aggregate `styles.css` file only contains two `@import` statements and is included in the displayed v3 CSS total.
- Package sizes: npm's packed and unpacked metadata.
- External peer dependencies such as React, React DOM, and Formik are excluded from both runtime totals.

The JavaScript totals are shipped-file measurements. Consumer bundlers may remove unused exports, combine chunks, and compress output differently.

## Baseline comparison

| Measurement | v2.2.5 | v3 current | Change |
| --- | ---: | ---: | ---: |
| Packed npm tarball | 13,595 B | 21,809 B | +8,214 B (+60.4%) |
| Unpacked npm package | 53,905 B | 88,544 B | +34,639 B (+64.3%) |
| Default UI JavaScript footprint | 32,872 B | 33,420 B | +548 B (+1.7%) |
| All shipped JavaScript | 32,872 B | 34,677 B | +1,805 B (+5.5%) |
| Default CSS | 5,696 B | 24,063 B | +18,367 B (+322.5%) |
| Package entries | 43 | 51 | +8 |

The packed and unpacked package is larger because v3 publishes more declarations, seven direct field subpaths, richer default UI styles, and accessibility states. The default compatibility entry has a small shared-chunk overhead, while consumers can now import one field without loading every other default field.

CSS growth is intentional but should remain visible. The v3 styles cover semantic tokens, four indicator variants, validation and transition states, responsive rail behavior, 44px controls, completion and empty states, reduced motion, and forced-colors support. Consumers using only `formik-stepper/core` load none of this CSS automatically.

## v3 budgets

The repeatable `yarn test:package` check currently enforces:

| Budget | Current | Limit |
| --- | ---: | ---: |
| Default entry dependency closure | 33,420 B | 34,000 B |
| Largest direct field closure (`fields/select`) | 6,513 B | 7,000 B |
| `core.js` entry | 115 B | 512 B |

The size gate now measures consumer dependency closures instead of summing mutually exclusive entry shims. The default entry has 580 B of headroom, while every direct field must remain below 7 KB. The select entry is currently largest because its read-only mode reuses `InputField` in addition to React Select integration. All shipped JavaScript is still reported (34,677 B) but is not a consumer download path.

The core entry imports only the shared workflow context chunk and does not import the default UI, React Select, persistence implementation, or CSS. This is the primary size-sensitive path for custom interfaces.

## Release interpretation

- The v3 default experience ships more CSS in exchange for the planned state, responsive, theme, and accessibility coverage.
- The default compatibility footprint remains close to v2 while direct field imports provide substantially narrower paths.
- Headless consumers have a dedicated narrow entry and opt into styles explicitly.
- The React 18 and React 19 packed-consumer fixtures verify the measured artifact rather than repository source aliases.

Re-run the measurements immediately before each prerelease because chunk output and npm metadata can change with implementation or dependency updates.
