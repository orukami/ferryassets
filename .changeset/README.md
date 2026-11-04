# Changesets

A change to the published package comes with a changeset: `pnpm changeset`, pick the bump and one line for the changelog, commit the file with the change.

- `patch` – anything compatible: fixes, new options, new output types. Most changes.
- `minor` – a breaking change (we are below 1.0): a renamed or removed option, a changed config shape, a different output for the same config.

Release: `pnpm version-packages` (bumps the version, writes `CHANGELOG.md`, commit it as `[release] version packages`), then `pnpm release` (build, publish, tag `ferryassets@<version>`, push the tags).
