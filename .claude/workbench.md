# Code Review Workbench rules for ferryassets

## Steps of each group

A group (task) with more than a few files always has its steps in this order, and each file belongs to exactly one of them. A step with no files is left out:

1. **Core** — `libs/core` (`ferryassets/core`)
2. **<output type>** — one step per output type: its package `libs/output-<type>`
3. **Runner** — `libs/ferryassets/src` (except tests)
4. **Tests** — `*.test.ts`
5. **Documentation** — `README.md`, `CONTRIBUTING.md`, `apps/docs`
6. **Other** — root and package configs, `package.json` files, lockfile, `scripts/`, `.claude/`, `CLAUDE.md`
