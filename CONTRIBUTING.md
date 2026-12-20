# Contributing to ferryassets

Thanks for helping. Bug reports, ideas and pull requests are all welcome.

## Bug fixes

Found a bug and know how to fix it? Open a pull request with the fix and a test that fails without it. For a bug you cannot fix yourself, open an issue with the exact error message, your `ferryassets.json`, and your ferryassets, Node and OS versions.

## New output types and options: describe them first

For a new output type or option, please open an issue first and describe **what** you want to ferry, **where** it should end up and the `ferryassets.json` you would like to write. A clear description is easier to fit into the design than a finished pull request.

## Where things are

A pnpm workspace: `libs/ferryassets` is the published package (the command and the run), `libs/core` is `ferryassets/core`, and every output type is its own package `libs/output-<type>`. Only `ferryassets` is published; the others are bundled into it.

## Before you push

- Keep each pull request to one change, with a test when it changes behaviour.
- Run `pnpm test`, `pnpm lint` and `pnpm tsc` before pushing.
- Code style: named exports, `type` rather than `interface`, one exported symbol per file, Prettier with single quotes. ESLint enforces most of it.
- Update `README.md` when you change what users configure or see.
- Commit messages: `[scope] lowercase concrete description`, e.g. `[avif] keep the alpha channel of transparent sources`.
