# Documentation Guidelines

`README.md` is what GitHub and npm show. `apps/docs` is the full documentation, a Mintlify site at `ferryassets.orukami.cz`.

## What the README covers

- What ferryassets does in two sentences, the command and one `ferryassets.json` at the top.
- The Outputs table with every output type, and an example for the ones with more than two options.
- Where the cache lives and how to keep it on CI.
- Writing your own output type: `defineOutput()`, `ferryassets.config.ts`, what `ferryassets/core` exports, copying a built-in output.
- The command line options and the library API.

## Examples run as written

Every `ferryassets.json` in the README and in `apps/docs` must pass `configSchema` (or the schema of the custom output it shows), and every option, default and path in it is checked against the packages in `libs/` when it is written. A change of behaviour updates the README and the docs pages in the same change.

## Made-up paths only

Examples use generic paths (`apps/site/public/blog`, `sources/`), never paths, names or files of a real project that uses ferryassets.

## The README is written once

The root `README.md` is what GitHub shows; `pnpm build` copies it into `libs/ferryassets` for npm. Edit only the root one.

## Pages of the documentation site

- English, plain sentences. `index`, `quickstart` and `how-it-works` at the top level.
- `config/` – the config file, the cache, the lock and CI.
- `outputs/` – `overview` and one page per built-in output type: what it does, an example, every option as a `ParamField`, then "Good to know".
- `custom-outputs/` – `defineOutput()`, copying a built-in output, `ferryassets/core`.
- `reference/` – the command line, the library API, troubleshooting.
- `changelog.mdx` – one `<Update>` per release, written for users from `libs/ferryassets/CHANGELOG.md` when releasing.

A new page is listed in `docs.json`. A renamed or deleted page gets an entry in `redirects` there, so its old URL keeps working.

## Every release has its changelog entry

Every release adds its `<Update>` to `apps/docs/changelog.mdx` before the `[release] version packages` commit, so the docs never show an older version than npm.

## Titles and descriptions fit the OG image

Mintlify writes the `title` and `description` of every page over `apps/docs/images/og-background.png`, which has the ferry in the bottom right corner.

- `title`: at most **24 characters**, the length of "Change a built-in output".
- `description`: at most **100 characters**, two lines in the image.

**Why**: a longer title stays on one line and runs into the ferry; a longer description is cut off with "…".

✅ DO: `title: 'Change a built-in output'`; check a new page at `/_mintlify/og/<page>.png` in the preview when it is close to a limit.

❌ DON'T: `title: 'Change a built-in output type'`.
