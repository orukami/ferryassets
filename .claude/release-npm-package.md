# Release rules for ferryassets

Read by the global `release-npm-package` skill; these rules win where they differ from it.

- **Package:** `ferryassets`, in `libs/ferryassets`. Tags are `ferryassets@<version>` (the older `v0.x` tags predate changesets).
- **Scripts (root `package.json`, pnpm):** `pnpm prepare-release` bumps the version and commits `[release] version packages`; `pnpm release` runs tsc, lint, test, build, `changeset publish` and `git push --follow-tags`. Both are guarded by `scripts/checkRelease.mjs` (on `main`, clean tree, changesets pending / none left).
- **Changesets:** named `YYYY-MM-DD-HHMM_<what>.md`, as in `.claude/commit-rules.md`; a changeset the skill writes is committed as `[release] add changeset for <what>`.
- **Build:** `pnpm run build` copies the root `README.md` and `LICENSE` into `libs/ferryassets` (gitignored), then tsup writes `libs/ferryassets/dist` and `scripts/writeJsonSchema.mjs` writes `libs/ferryassets/schema.json`.
- **Expected files in the tarball:** `package.json`, `README.md`, `LICENSE`, `CHANGELOG.md`, `schema.json`, `core/package.json`, `dist/cli.js`, `dist/index.js`, `dist/core.js`, `dist/index.d.ts`, `dist/core.d.ts`. No source maps.
- **Bundle:** only `@ferryassets/*` (core and the output types) is inlined; `ferryassets/core` stays an external import of the package's own `./core` entry; everything else is a `require` of a package in `dependencies` or `peerDependencies` (`zod`).
- **Nothing private:** the repository and the package are public; the personal-data check of step 5 also covers names, paths and data of the projects that use ferryassets (see "Nothing private leaks" in `.claude/commit-rules.md`).
- **Smoke test:** `node libs/ferryassets/dist/cli.js --help` prints the usage (the CLI has no `--version`), and `node -e "require('./libs/ferryassets')"` loads the library entry.
