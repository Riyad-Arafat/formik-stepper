# Formik Stepper v3 Compatibility Policy

## Supported targets

| Dependency | v3 target | Policy |
| --- | --- | --- |
| React | 18 and 19 | Both majors remain supported through the v3 line. |
| React DOM | 18 and 19 | Must use the same major as React. |
| Formik | 2.4 | The initial v3 release targets the maintained Formik 2 API. |
| TypeScript | 6.x consumer compiler | The packed fixtures compile the public API with TypeScript 6 and `NodeNext` resolution. |

React 19 is the active development and unit-test environment. Both React majors are verified using installed tarballs. The fixtures use Formik 2.4.6, the minimum supported version.

## Compatibility rules

- A React or Formik compatibility change requires a major release unless it only widens support.
- Headless imports must not require default UI styles.
- Importing the package must remain safe in server-rendered environments.
- Public types, stable step IDs, and render-slot contracts are part of the supported API.
- The v3 [playground and form builder](./playground/) provide the interactive examples.
