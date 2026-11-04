# Common Code Guidelines

## Security Risk Assessment

- **MANDATORY**: Review every change for security risks and alert the developer immediately when one is found.
- Watch especially for:
  - Paths from a config that escape where they should go: an output that empties its target (`ios-catalog`, `ios-bundle`) must go through `resolveInsideRoot`, and new outputs that delete or overwrite follow the same rule.
  - Shell injection: external tools (git, a future ffmpeg) are run with `execFileSync` and an argument array, never through a shell string.
  - Files from disk trusted without parsing (configs, the cache map).
  - Hardcoded tokens or credentials.
- Provide the specific risk and a suggested fix.

## Typo Checking

Check code, comments, the README and the JSON Schema descriptions (`.describe()`) for typos — the descriptions show up in every user's editor.

## Critical Code Review

- **MANDATORY**: Point out errors, inconsistencies and likely bugs as soon as you see them, with a suggested correction. Never assume the developer meant it.
- Common mistakes here:
  - A setting that changes an encoded file but is missing from its hash (`computeImageHash`) — the cache would keep serving the old file.
  - A path resolved from the wrong base: `avif` paths are relative to the config, `copy` and iOS targets to the repository root.
  - Writing into the shared cache without `writeFileAtomic`, or replacing the cache map instead of merging it (`updateCacheMap`) — other checkouts use the same cache at the same time.

## Code Comments

- English, explaining why rather than what.
- No `// TODO`; open work goes to `PROGRESS.md`.

## Package Manager

- `pnpm` only (Node 22.14.0 locally, the package supports Node 20+). Never `npm install` or `yarn`, never a `package-lock.json`.

## Changesets only from staged changes

- A `.changeset/*.md` is written only by `/commit-fast` (or on an explicit request), from what is staged. Never write one while the work is still in progress.
- Why: a changeset describes a commit; written ahead of time it goes stale or ends up committed with unrelated work.
