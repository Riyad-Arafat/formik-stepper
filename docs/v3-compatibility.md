# Formik Stepper v3 Compatibility Policy

These targets apply to [Formik Stepper 3.0.0](https://www.npmjs.com/package/formik-stepper/v/3.0.0) and the v3 release line.

## Supported targets

| Dependency | v3 target | Policy |
| --- | --- | --- |
| React | 18 and 19 | Both majors remain supported through the v3 line. |
| React DOM | 18 and 19 | Must use the same major as React. |
| Formik | `^2.4.6` | Minimum supported release is 2.4.6. |
| TypeScript | 6.x consumer compiler | The packed fixtures compile the public API with TypeScript 6 and `NodeNext` resolution. |

React 19 is the active development and unit-test environment. Both React majors are verified using installed tarballs. The fixtures use Formik 2.4.6, the minimum supported version.

## Compatibility rules

- A React or Formik compatibility change requires a major release unless it only widens support.
- Headless imports must not require default UI styles.
- Importing the package must remain safe in server-rendered environments.
- Public types, stable step IDs, and render-slot contracts are part of the supported API.
- The v3 [playground and form builder](https://riyad-arafat.github.io/formik-stepper/) provide the interactive examples.
