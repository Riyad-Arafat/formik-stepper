# Formik Stepper v3 Release Playbook

This playbook defines the release sequence for v3. It prepares commands and decision gates but does not authorize publishing. Every npm publish and dist-tag change is a deliberate maintainer action.

## Release channels

| Stage | Version example | npm tag | Entry criteria | Exit criteria |
| --- | --- | --- | --- | --- |
| Alpha | `3.0.0-alpha.0` | `next` | Public API and package artifact are ready for external migration | Representative consumers can install, render, and report actionable API feedback |
| Beta | `3.0.0-beta.0` | `next` | API shape is stable; critical alpha issues are resolved | Accessibility, package, migration, and responsive checks are complete |
| Release candidate | `3.0.0-rc.0` | `next` | Public API is frozen except for critical fixes | No unresolved release blockers; final artifact matches the reviewed candidate |
| Stable | `3.0.0` | `latest` | RC verification passes without artifact changes | npm metadata, docs, and support policy are confirmed after publish |

Do not reuse a published version. Increment the prerelease number for every artifact, even when the previous publish is deprecated.

## Automated verification

Run the complete release gate from a clean checkout:

```bash
npm install --global corepack@0.36.0
corepack enable
yarn install --immutable
yarn verify:release
```

`verify:release` performs:

1. ESLint with zero warnings.
2. Unit, workflow, keyboard, and automated accessibility tests.
3. Library build and package smoke checks.
4. Documentation playground production build.
5. Packed-tarball installation, declaration compilation, export resolution, and SSR rendering under React 18 and React 19.

CI repeats the local quality gates and packed-consumer tests in separate jobs on Node.js 26.

## Alpha checklist

### Artifact

- [ ] Set a unique `3.0.0-alpha.N` version without creating a Git tag yet.
- [ ] Run `yarn verify:release` from a clean checkout.
- [ ] Run `npm pack --dry-run --json` and review every included file.
- [ ] Confirm the packed and runtime sizes against [v3-package-size.md](./v3-package-size.md).
- [ ] Install the exact tarball into at least one representative v2 application.
- [ ] Confirm root, core, default, persistence, and stylesheet exports.

### Product behavior

- [ ] Complete a basic two-step form.
- [ ] Trigger field validation and follow every error-summary link.
- [ ] Exercise async success, cancellation, thrown failure, retry, and duplicate-click protection.
- [ ] Exercise conditional branching and removal of the active step.
- [ ] Restore a current draft and a draft containing a removed step ID.
- [ ] Verify completion and empty states.
- [ ] Verify default and token-themed UI.

### Accessibility and responsive behavior

- [ ] Complete keyboard-only forward, backward, error, retry, dismiss, and submit flows.
- [ ] Run manual VoiceOver and NVDA smoke checks, recording browser and version.
- [ ] Check 375px, 768px, 1024px, and 1440px viewport widths.
- [ ] Check 200% text zoom, reduced motion, and forced-colors mode.
- [ ] Store screenshots for each indicator variant and documented state.

### Documentation

- [ ] Review [v3-migration.md](./v3-migration.md) against a real v2 migration.
- [ ] Replace placeholders in [v3-release-notes.md](./v3-release-notes.md).
- [ ] Confirm the React/Formik compatibility table.
- [ ] Confirm every playground snippet compiles when copied into a fresh consumer.

## 3.0.0-alpha.0 verification

| Gate | Evidence |
| --- | --- |
| Registry version | npm listed v2.2.5 on `latest` and no existing `3.0.0-alpha.0` on December 6, 2026. Recheck immediately before publishing. |
| Packed artifact | Reviewed all 51 entries. The tarball was 22,334 B packed and 89,502 B unpacked. Package smoke passed public entry resolution and size budgets. |
| Representative migration | Built the repository's v2.2.5 BasicForm and MultiStep in a temporary React 18.3.1 and Vite 8.4.1 app. Installed the exact alpha tarball, added stable IDs, and changed the stylesheet import. Both builds showed validation errors. The two-step form supported forward and backward navigation, retained entered values, and submitted successfully. Alpha displayed the documented completion screen. |
| Playground examples | Compiled ten snippets extracted from the built playground against the installed tarball with TypeScript 6.0.3. The set covers all four indicators, validation disabled with themed floating fields, and all five workflow examples. |
| Browser verification | Chrome 158 passed the viewport matrix, keyboard activation of every error-summary link in the account step, async retry and dismissal, and completion. See the [responsive verification](./v3-responsive-verification.md) for media emulation and text scaling. |

Manual VoiceOver and NVDA results are still needed. Record the OS, browser, screen reader version, and result for step announcements, validation links, async failure and retry, Dismiss focus restoration, and completion.

## GitHub Actions release

Configure npm Trusted Publishing for the existing `formik-stepper` package. Select GitHub Actions, owner `Riyad-Arafat`, repository `formik-stepper`, and workflow filename `release.yml`. Enable the `npm publish` permission and leave the environment name empty. The workflow uses GitHub OIDC. See [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).

1. Set the intended version in `package.json` and merge the release commit into `master`.
2. Open **Actions → Release npm package → Run workflow**. Select `master` and enter the exact version. Leave **Publish to npm and create a GitHub release** unchecked to build, verify, and download the tarball without changing npm or GitHub releases.
3. To release, run the workflow from `master` with the same version and enable the publish option. The workflow verifies the tarball it publishes. Alpha, beta, and RC versions use npm `next`. Stable versions use npm `latest`.
4. Check the workflow summary and the npm package page. GitHub creates the matching `v<version>` release from the verified commit after npm returns the expected tarball integrity and dist-tag.

If publication succeeds and a later job fails, rerun the failed job. An existing npm version can be reused in the verification step only if its integrity and expected dist-tag match. A conflicting Git tag, different npm artifact, or changed dist-tag requires investigation before retrying.

If npm returns `ENEEDAUTH` or `E404` on the publish request, check the Trusted Publisher entry on the npm package. The entry must match the owner, repository, filename, environment, and permitted action above. The **Publish verified tarball** step logs npm's OIDC exchange result. If you changed the workflow itself, start a new run from the updated `master`.

For stable v3, enter `3.0.0` after the package manifest has that version and the stable release gates have passed.

## Representative migration feedback

Recruit at least two v2 consumers with different needs:

- A simple default-styled linear form.
- A customized, conditional, or asynchronous workflow.

For each migration, record:

- Previous and new package versions.
- React, Formik, TypeScript, framework, and bundler versions.
- Time spent and manual changes required.
- Breaking behavior not already documented.
- Accessibility or responsive regressions.
- Whether the root or headless entry was used.

An issue is a release blocker when it can cause data loss, duplicate submission, inaccessible completion, an unresolvable package import, or an undocumented breaking workflow change.

## v2 support window

Recommended policy for approval before stable v3:

- Keep v2 on the npm `latest` tag until v3 stable is published.
- Provide six months of critical compatibility and security fixes after the v3 stable date.
- Do not add new features to v2 during that window.
- Publish the exact end date in the stable v3 release notes and v2 README.
- After the window, accept security reports but handle fixes according to severity and feasibility.

This policy is a draft until the maintainer confirms the stable release date and support commitment.

## Rollback and deprecation

Published npm versions are immutable. If a prerelease is defective:

1. Stop promotion to the next stage.
2. Deprecate the exact broken version with an actionable message and replacement version.
3. Publish a new prerelease number after verification.
4. Move `next` only after the replacement artifact passes the post-publish smoke check.
5. Document the affected versions and failure mode.

Do not unpublish a version except when npm policy, legal requirements, or a confirmed security incident requires it.

If stable v3 has a release-blocking defect, keep the last known-good version on `latest`, publish a patch candidate, and validate it through the same packed-consumer gate before changing dist-tags.
