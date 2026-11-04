# Code Review Workbench rules for ferryassets

## Steps of each group

A group (task) with more than a few files always has its steps in this order, and each file belongs to exactly one of them. A step with no files is left out:

1. **Schema** — `src/schemas/`, `src/types/`
2. **<output type>** — one step per output type: its `src/outputs/run…Output.ts` and the helpers in `src/utils/` only it uses
3. **Core** — `src/ferryAssets.ts`, `src/cli.ts`, `src/index.ts`, the cache and config helpers in `src/utils/`
4. **Tests** — `*.test.ts`
5. **Documentation** — `README.md`, `CONTRIBUTING.md`, `PROGRESS.md`
6. **Other** — root config, lockfile, `scripts/`, `.claude/`, `CLAUDE.md`
