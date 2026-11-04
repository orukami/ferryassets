# Progress

Where ferryassets stands and what is left before it replaces the image sync it grew out of.

## Done

- The package: the `ferryassets` command, the `ferryAssets()` API, outputs `avif`, `copy`, `ios-catalog` and `ios-bundle`, `schema.json` generated on build for the `$schema` of every config.
- The cache in the git common dir (`.git/ferryassets`), shared by the main checkout and all worktrees; `--cache-dir` or `FERRYASSETS_CACHE_DIR` override it, outside git it is `node_modules/.cache/ferryassets`.
- Tests: encoding with a manifest, copying, reuse from the cache, a cache shared by two checkouts, an invalid config.
- Repository setup: guidelines in `.claude/`, Changesets, ESLint, Prettier, Vitest, MIT license.

## Decisions

- **One package, not a monorepo** — only one thing is published.
- **The cache is keyed by hash, not by output path.** Each entry is the hash of the source bytes, the output type and every setting; the file is stored as `files/<hash>`. Two branches with different versions of one image each find their own, also when they build at the same time. Writes are atomic, the map is merged on write instead of replaced, and entries unused for 30 days are dropped with their files.
- **The config shape**: `outputs[]` with `type` and `to`, `copy` takes `files.<name>.to`. Configs written for the old image sync need rewriting.
- **`avif` reads** `png`, `jpg`, `jpeg`, `webp` and `tiff`; the iOS outputs stay PNG only.
- **The name** is lowercase `ferryassets` everywhere; the npm name and the domain `ferryassets.com` were free when it was chosen.

## Next

- Move the first project over: rewrite its configs to `ferryassets.json`, replace its own sync library with `npx ferryassets`, point its CI cache at `.git/ferryassets`.
- Publish `0.1.0` to npm and add `repository` to `package.json`.
- Register `ferryassets.com` if the site is wanted.

## Later

- **Committed hashes next to the outputs.** Each run writes the hash of the source and its settings for every output file into a committed file (`.ferryassets-hashes.json` in each output directory, or one map in the root). A machine or a fresh checkout without the cache then finds the outputs up to date and encodes nothing until a source or a config changes; the bytes of an output change only when its source really did. Needs reading and writing the map and a check in `encodeImage` before encoding.
