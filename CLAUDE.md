# CLAUDE.md

## Naming

- **ferryassets**, one lowercase word everywhere: prose, npm, the command, the config file (`ferryassets.json`) and the domain `ferryassets.com`. Never "FerryAssets", "Ferry Assets" or "ferry-assets".
- The function is `ferryAssets()` (camelCase like every function); that is code, not the name.

ferryassets is a command and a library that ferries source assets to every place that needs them: each source directory has a `ferryassets.json` listing its outputs (encode to AVIF, copy, place into an iOS app), encoded files are cached in the git common dir, shared by all worktrees, and a committed `ferryassets.lock.json` keeps outputs byte-identical across machines. A project can add or replace output types with `defineOutput()` from `ferryassets/core` in a root `ferryassets.config.ts`. `README.md` is the public README for GitHub and npm.

## How we work

- **Never commit on your own.** No `git commit`, `git add`, merge or push unless the user asks for it explicitly in the current conversation. This holds in a worktree too, even "just as a checkpoint". Leave work in progress uncommitted on disk.
- Commits go through `/commit-fast`, which follows `.claude/commit-rules.md` (scopes, precommit checks, README check, changesets).
- **Whenever the user points something out** (a correction, a preference, "don't do X"), write it down straight away as its own `##` section in the guideline it belongs to (`.claude/guidelines/*.md`), in English, in the style of that file (short description, why, ✅ DO / ❌ DON'T when it helps). No names, dates or history of how the rule came about, only the rule as it is now. Replace a section it contradicts. When no guideline fits, add one and list it below. Not in `CLAUDE.md`.

## Guidelines

Read the guideline before working in its area:

- `.claude/guidelines/common.md` – security review and typo checks, for every change.
- `.claude/guidelines/typescript.md` – TypeScript: exports, one symbol per file, naming, constants, env.
- `.claude/guidelines/validations.md` – zod schemas: where they live, the config schema and `schema.json`.
- `.claude/guidelines/outputs.md` – output types: one package each, `defineOutput`, imports only from `ferryassets/core`, registration, the cache.
- `.claude/guidelines/documentation.md` – `README.md` and the documentation site `apps/docs`: what they cover, examples that run.
- `.claude/workbench.md` – how the review workbench groups changes.

## Repository map

A pnpm workspace. Only `ferryassets` is published; the other packages are private and bundled into it.

- `libs/ferryassets/` – the npm package `ferryassets`: the command, `ferryAssets()`, `defineConfig`, the project config and the built-in output list. Built with tsup into one CommonJS `dist` with the private packages inside.
  - `src/cli.ts` – the `ferryassets` command; the only file that reads `process.env`.
  - `src/ferryAssets.ts` – one run: find the configs, run their outputs, update the cache map.
  - `src/builtinOutputs.ts`, `src/schemas/configSchema.ts` – the built-in output types; a new one is added to both.
  - `src/utils/loadProjectConfig.ts` – reads `ferryassets.config.ts` from the root with jiti (custom output types).
  - `core/package.json` – points `ferryassets/core` at `dist/core.js` for resolvers that do not read `exports` (eslint-plugin-import, TypeScript `node10`).
  - `scripts/writeJsonSchema.mjs` – writes `schema.json` from the built config schema (`pnpm build`); gitignored, shipped to npm, referenced by `$schema`.
- `libs/core/` – `@ferryassets/core` (private), shipped as `ferryassets/core`: `defineOutput`, the types of a run and the helpers outputs share (source listing, the cache, the lock). Everything imports it as `ferryassets/core`; `paths` in `tsconfig.json`, the vitest alias and the tsup config map that name to its source.
- `libs/output-<type>/` – one private package per output type (`@ferryassets/output-avif`, …). Written so the `src` folder works unchanged when copied into another project. See `outputs.md`.
- `apps/docs/` – the documentation site `ferryassets.orukami.cz` in Mintlify (private, English). `pnpm --filter @ferryassets/docs dev` (port 8072), `broken-links`. See `documentation.md`.
- `scripts/copyPackageFiles.mjs` – copies `README.md` and `LICENSE` into `libs/ferryassets` before a build, so npm ships them.
- `scripts/checkRelease.mjs` – the guard in front of `version-packages`, `prepare-release` and `release`: stops unless on `main` with a clean working tree, and with changesets pending (`--pending`) or none left (`--none`).
- `LICENSE` – MIT.

## Versions and releases

One published package, `ferryassets`, versioned with Changesets (`.changeset/`); the private packages are never versioned or tagged. Semantic versioning: `patch` for a fix, `minor` for a new compatible feature, `major` for a breaking change (a renamed option, a changed config shape, a different output for the same config, a changed export of `ferryassets` or `ferryassets/core`).

1. Change the package and run `pnpm changeset` (or let `/commit-fast` write it for the staged change); the changeset is committed with the code and merged to `main` with it.
2. When releasing, in the main checkout on `main`, run `pnpm prepare-release`: it bumps the version, writes `libs/ferryassets/CHANGELOG.md`, deletes the used changesets and commits that as exactly `[release] version packages`. (`pnpm version-packages` does the same without the commit.)
3. Log in to npm once (`npm login`, check with `npm whoami`).
4. Run `pnpm release`: `pnpm tsc`, `pnpm lint`, `pnpm test`, `pnpm build`, `changeset publish` (tags `ferryassets@<version>`), then `git push --follow-tags`.

Each of these three scripts first runs `scripts/checkRelease.mjs` and stops with a message when the state is wrong: not on `main`, uncommitted changes, no changeset to release (`prepare-release`, `version-packages`) or changesets not yet turned into a version (`release`).

A release is run by hand, never by Claude unasked. `commit-fast` never bumps versions, tags or publishes.
