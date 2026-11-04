# Output Types

An output type is one thing a `ferryassets.json` can ask for (`avif`, `copy`, `ios-catalog`, `ios-bundle`).

## Files of an output type

Each output type is exactly these files, named after the `type` in camelCase:

1. `src/schemas/<type>OutputSchema.ts` – the zod schema with `type: z.literal('<type>')` and a `.describe()` on every option.
2. `src/types/<Type>OutputParams.ts` – `z.infer` of that schema.
3. `src/outputs/run<Type>Output.ts` – `run<Type>Output({ sourceDir, params, context })`, which writes the output and returns one `OutputResult` per file it wrote.
4. Its line in `configSchema` (the union) and in the `match` of `src/utils/processConfig.ts`.
5. Its row in the Outputs table of `README.md`, with an example when it has more than two options.
6. A test in `src/ferryAssets.test.ts` that runs it end to end.

Helpers only one output uses go to `src/utils/` like any other function.

## Paths

- Paths that belong to the source (where a generated file goes next to it) are relative to the config file.
- Targets other apps own are relative to the repository root, so every checkout and worktree writes into its own copy; an absolute path reaches another repository.
- An output that empties or deletes its target resolves it with `resolveInsideRoot` and validates its shape in the schema (`.xcassets`, a `Resources` folder), so a typo can never wipe an unrelated directory.
- When a target's parent directory does not exist, the output warns and skips it (the other repository is not checked out here); a missing source fails the run.

## Caching

An output whose work is slow (encoding, transcoding) goes through the cache:

- Its hash covers the source bytes, the output type and every setting that changes the result — never the output path, so outputs with the same settings share one cached file.
- The file is written with `writeFileAtomic` to `getCacheFilePath({ cacheDir, hash })` and copied from there to the target, so a restored cache alone fills a fresh checkout.
- Encoders are not byte-for-byte reproducible across CPUs and thread counts, so the target is not overwritten when it already holds the bytes its `ferryassets.lock.json` entry or the cache records (`placeImage`); it returns `lock: { to, fileName, entry }` per file, and `processConfig` writes the lock. A lock entry is replaced only when its source hash changes, never because this machine wrote other bytes.
- It returns `{ reused, cache: { hash, entry } }`; `ferryAssets` merges the entries into the cache map. Data a manifest needs later (size, placeholder) goes into the entry, so a cached file is never decoded again.

An output that only copies or writes small files (`copy`, the iOS outputs) skips the cache and returns `{ reused: false }` per file.
