# Commit rules (ferryassets)

Extends the global `commit-fast` skill.

## Format

`[scope] lowercase concrete description`, no trailing period, English, single line.

## Scopes

- `[cli]` – `libs/ferryassets/src/cli.ts`
- `[runner]` – `libs/ferryassets/src/ferryAssets.ts`, config discovery, the project config, `libs/ferryassets/src/index.ts`
- `[core]` – `libs/core` (`ferryassets/core`: `defineOutput`, shared types and helpers)
- `[cache]` – the cache map, cache files, hashing, `resolveCacheDir`
- `[avif]`, `[copy]`, `[ios-bundle]`, `[ios-catalog]`, `[android-res]` – one output type: its package `libs/output-<type>`
- `[schema]` – `configSchema.ts`, `libs/ferryassets/scripts/writeJsonSchema.mjs`
- `[build]` – `libs/ferryassets/tsup.config.mts`, `scripts/`, the workspace setup
- `[readme]` – `README.md`, `CONTRIBUTING.md`
- `[claude]` – `CLAUDE.md`, `.claude/`
- `[release]` – the commit `pnpm version-packages` makes (version, `libs/ferryassets/CHANGELOG.md`, used-up `.changeset/*.md`), always exactly `[release] version packages`
- `[eslint]`, `[typescript]`, `[gitignore]`, `[deps]` – tooling
- Several: `[avif,cache]`

## Changesets

- When the staged change touches `src/` of any package in `libs/` (not just tests or comments), the build or `libs/ferryassets/package.json` in a way npm users get, a `.changeset/*.md` naming `'ferryassets'` must be staged too.
- Missing one: write it yourself (`patch` for a fix, `minor` for a new compatible feature, `major` for a breaking change; one English line for the changelog), stage it together with the change and commit; name it in the report. This is the one file `/commit-fast` stages on its own.
- A change that writes a different or additional file for the same config (e.g. a new lock file) is `major`.
- A changeset describes only what is staged (`git diff --cached`), never changes still only in the working tree.
- File name: `YYYY-MM-DD-HHMM_<what>.md` with `<what>` in kebab-case, e.g. `2026-11-04-1840_avif-keep-alpha.md`.
- Never tag, bump versions or publish from this command. Releases are `pnpm version-packages` and `pnpm release`, run by the user.

## Precommit checks

- `pnpm lint`
- `pnpm tsc`
- `pnpm test`

### Nothing private leaks into the public repository

Runs before every commit, whatever is staged. The repository is public on GitHub and the package on npm: whatever is committed is out for good, even when a later commit removes it.

- Go through **the whole** staged diff (`git diff --cached`, every file, every line, new files in full) and the commit message.
- Look for:
  - **Secrets**: API keys, tokens, passwords, private keys, `npm` credentials, `.env` files with real values.
  - **Other projects**: names, links, code, paths or data from the projects that use ferryassets, from clients or employers. Examples use made-up paths (`apps/site/public/blog`), never a real project's.
  - **Personal and local details**: private email addresses, absolute local paths (`/Users/…`), machine names, internal hostnames and IP addresses.
- When anything is found: **do not commit**. List each finding as `file:line` with what it is and a suggested fix, and wait for the user. A real secret that was ever committed or pushed is rotated, not just deleted.
- When nothing is found, say so in one line and go on.

### README stays in line with the commit

Runs before every commit, whatever is staged.

- Read `README.md` against the staged change: options, output types, defaults, cache locations, the command line and the examples.
- Fix anything the change makes wrong, outdated or missing yourself in the working tree, without staging it. Then stop before committing: list each change in one line and ask the user to look it over, so it lands in **the same commit** as the code.
- When nothing needs changing, say so in one line and commit.
