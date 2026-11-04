# Progress

Where ferryassets stands and what is left before it replaces the image sync it grew out of.

## Done

- The package: the `ferryassets` command, the `ferryAssets()` API, outputs `avif`, `copy`, `ios-catalog` and `ios-bundle`, `schema.json` generated on build for the `$schema` of every config.
- The cache in the git common dir (`.git/ferryassets`), shared by the main checkout and all worktrees; `--cache-dir` or `FERRYASSETS_CACHE_DIR` override it, outside git it is `node_modules/.cache/ferryassets`.
- **The lock** (`ferryassets.lock.json` next to each config with an `avif` output): the source hash and the output hash of every encoded file. A file on disk that matches it is kept, so committed outputs do not change between machines and a cold cache encodes nothing. Verified between an x86_64 Linux machine and an arm64 Mac with the same sharp 0.34.5.
- Outputs of one run with the same settings encode once: an entry written during the run is visible to the outputs after it.
- Tests: encoding with a manifest, copying, reuse from the cache, a cache shared by two checkouts, an invalid config.
- Repository setup: guidelines in `.claude/`, Changesets, ESLint, Prettier, Vitest, MIT license.

## Decisions

- **One package, not a monorepo** — only one thing is published.
- **The cache is keyed by hash, not by output path.** Each entry is the hash of the source bytes, the output type and every setting; the file is stored as `files/<hash>`. Two branches with different versions of one image each find their own, also when they build at the same time. Writes are atomic, the map is merged on write instead of replaced, and entries unused for 30 days are dropped with their files.
- **The config shape**: `outputs[]` with `type` and `to`, `copy` takes `files.<name>.to`. Configs written for the old image sync need rewriting.
- **`avif` reads** `png`, `jpg`, `jpeg`, `webp` and `tiff`; the iOS outputs stay PNG only.
- **The name** is lowercase `ferryassets` everywhere; the npm name and the domain `ferryassets.com` were free when it was chosen.

- **AVIF bytes are not reproducible across machines**, and pinning versions does not fix it. With the same sharp 0.34.5, libvips 8.17.3 and aom 3.13.1, an x86_64 Linux machine and an arm64 Mac write different AVIF bytes for the same source and settings; the Mac with one thread matches the Linux machine for some images only, so both the CPU (SIMD paths in aom) and the thread count change the result. Resizing, PNG and the WebP placeholder are byte-identical. Hence the lock, which compares against what was written instead of expecting the encoder to repeat itself.
- **The lock lives next to the config, not in the output directory**, so it never ships in a `public/` folder. An unchanged source keeps its lock entry even when another machine writes other bytes for an uncommitted output, so the lock changes only with a source or a setting.

## Next

- Move the first project over: rewrite its configs to `ferryassets.json`, replace its own sync library with `npx ferryassets`, point its CI cache at `.git/ferryassets`.
- Publish `0.1.0` to npm and add `repository` to `package.json`.
- Register `ferryassets.com` if the site is wanted.

## Later

- Nothing planned.
