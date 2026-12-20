# Documentation Guidelines

`README.md` is the documentation: GitHub and npm both show it.

## What the README covers

- What ferryassets does in two sentences, the command and one `ferryassets.json` at the top.
- The Outputs table with every output type, and an example for the ones with more than two options.
- Where the cache lives and how to keep it on CI.
- Writing your own output type: `defineOutput()`, `ferryassets.config.ts`, what `ferryassets/core` exports, copying a built-in output.
- The command line options and the library API.

## Examples run as written

Every `ferryassets.json` in the README must pass `configSchema`, and every option, default and path in it is checked against the packages in `libs/` when it is written. A change of behaviour updates the README in the same change.

## Made-up paths only

Examples use generic paths (`apps/site/public/blog`, `sources/`), never paths, names or files of a real project that uses ferryassets.

## The README is written once

The root `README.md` is what GitHub shows; `pnpm build` copies it into `libs/ferryassets` for npm. Edit only the root one.
