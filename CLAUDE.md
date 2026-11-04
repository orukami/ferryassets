# CLAUDE.md

## Naming

- **ferryassets**, one lowercase word everywhere: prose, npm, the command, the config file (`ferryassets.json`) and the domain `ferryassets.com`. Never "FerryAssets", "Ferry Assets" or "ferry-assets".
- The function is `ferryAssets()` (camelCase like every function); that is code, not the name.

ferryassets is a command and a library that ferries source assets to every place that needs them: each source directory has a `ferryassets.json` listing its outputs (encode to AVIF, copy, place into an iOS app), encoded files are cached in the git common dir, shared by all worktrees, and a committed `ferryassets.lock.json` keeps outputs byte-identical across machines. `README.md` is the public README for GitHub and npm.

## How we work

- **Never commit on your own.** No `git commit`, `git add`, merge or push unless the user asks for it explicitly in the current conversation. This holds in a worktree too, even "just as a checkpoint". Leave work in progress uncommitted on disk.
- Commits go through `/commit-fast`, which follows `.claude/commit-rules.md` (scopes, precommit checks, README check, changesets).
- **Whenever the user points something out** (a correction, a preference, "don't do X"), write it down straight away as its own `##` section in the guideline it belongs to (`.claude/guidelines/*.md`), in English, in the style of that file (short description, why, ✅ DO / ❌ DON'T when it helps). No names, dates or history of how the rule came about, only the rule as it is now. Replace a section it contradicts. When no guideline fits, add one and list it below. Not in `CLAUDE.md`.

## Guidelines

Read the guideline before working in its area:

- `.claude/guidelines/common.md` – security review and typo checks, for every change.
- `.claude/guidelines/typescript.md` – TypeScript: exports, one symbol per file, naming, constants, env.
- `.claude/guidelines/validations.md` – zod schemas: where they live, the config schema and `schema.json`.
- `.claude/guidelines/outputs.md` – output types: one schema, one params type, one `run…Output`, registration, the cache.
- `.claude/guidelines/documentation.md` – `README.md`: what it covers, examples that run.
- `.claude/workbench.md` – how the review workbench groups changes.

## Repository map

- `src/cli.ts` – the `ferryassets` command; the only file that reads `process.env`.
- `src/ferryAssets.ts` – one run: find the configs, run their outputs, update the cache map.
- `src/outputs/` – one `run<Type>Output.ts` per output type. See `outputs.md`.
- `src/schemas/` – zod schemas: the config (`configSchema.ts`, one schema per output type) the cache map and the lock.
- `src/types/` – one type per file, most of them `z.infer` of a schema.
- `src/utils/` – one function per file: config discovery, the cache, the lock, hashing, encoding, manifests.
- `scripts/writeJsonSchema.mjs` – writes `schema.json` from the built config schema (`pnpm build`); gitignored, shipped to npm, referenced by `$schema`.
- `PROGRESS.md` – what is done, the decisions taken and what is next.
- `LICENSE` – MIT.

## Versions and releases

One package, versioned with Changesets (`.changeset/`). Below 1.0: `patch` for anything compatible, `minor` for a breaking change (a renamed option, a changed config shape, a different output for the same config).

1. Change the package and run `pnpm changeset` (or let `/commit-fast` write it for the staged change).
2. When releasing, run `pnpm version-packages`: it bumps the version, writes `CHANGELOG.md` and deletes the used changesets. Commit it as exactly `[release] version packages`.
3. Log in to npm once (`npm login`, check with `npm whoami`).
4. Run `pnpm release`: `pnpm build`, `changeset publish` (tags `v<version>`), then `git push --follow-tags`.

A release is run by hand, never by Claude unasked. `commit-fast` never bumps versions, tags or publishes.
