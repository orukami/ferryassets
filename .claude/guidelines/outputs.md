# Output Types

An output type is one thing a `ferryassets.json` can ask for (`avif`, `copy`, `ios-catalog`, `ios-bundle`, `android-res`, `manifest-ts`).

## One package per output type

Each output type is a private package `libs/output-<type>` (`@ferryassets/output-<type>`), with these files named after the `type` in camelCase:

1. `src/schemas/<type>OutputSchema.ts` – a `z.strictObject` (nested objects too) with `type: z.literal('<type>')` and a `.describe()` on every option, so a misspelled option fails the run and `schema.json` flags it.
2. `src/types/<Type>OutputParams.ts` – `z.infer` of that schema.
3. `src/<type>Output.ts` – `export const <type>Output = defineOutput({ schema, run })`; `run({ sourceDir, params, context })` writes the output and returns one `OutputResult` per file it wrote.
4. `src/index.ts` – exports the output and its params type.
5. `src/constants.ts` when it needs constants, and `src/utils/` for helpers only it uses.
6. `package.json` – private, version `0.0.0`, `main: src/index.ts`, its runtime `dependencies` (`sharp`, `zod`) with the same ranges as the `dependencies` or `peerDependencies` (zod) of `libs/ferryassets` (checked by `bundledDependencies.test.ts`).
7. Registration in `libs/ferryassets`: a `devDependency` `"@ferryassets/output-<type>": "workspace:*"`, a line in `src/builtinOutputs.ts` and in `src/schemas/configSchema.ts`.
8. Its row in the Outputs table of `README.md`, with an example when it has more than two options.
9. A test: end to end in `libs/ferryassets/src/ferryAssets.test.ts`, or in the package next to the output calling `<type>Output.run()` with the parsed schema.

## Copyable without changes

The `src` folder of an output package must work as it is when copied into another project that has `ferryassets` installed:

- ✅ Import from `ferryassets/core`, from npm packages listed in its own `package.json`, and from its own files.
- ❌ Never import `@ferryassets/core`, another output package, or a relative path out of the package (`../../core/src/...`).
- ❌ No constant or helper shared with another output through anything but `ferryassets/core`; a short list both need (accepted image extensions) is repeated in each package's `constants.ts`.
- ✅ Types imported with `import type`, so the copy compiles under `verbatimModuleSyntax` too.
- ✅ Relative imports end with `.js` (`./utils/placeImage.js`), so the copy compiles in an ESM project with `moduleResolution` `node16` or `nodenext` too.

What an output needs from the run that `ferryassets/core` does not export yet is added to `libs/core` and its `index.ts`. Everything exported there is public API: changing or removing it is a breaking change.

## Paths

- Paths that belong to the source (where a generated file goes next to it) are relative to the config file.
- Targets other apps own are relative to the repository root, so every checkout and worktree writes into its own copy; an absolute path reaches another repository.
- An output that empties or deletes its target resolves it with `resolveInsideRoot` and validates its shape in the schema (`.xcassets`, a `Resources` folder), so a typo can never wipe an unrelated directory.
- When a target's parent directory does not exist, the output warns and skips it (the other repository is not checked out here); a missing source fails the run.
- Absolute paths are recognised with `isAbsolute`, never `startsWith('/')`, so `C:\\…` works on Windows.
- Two sources that would be written under one name fail the run before anything is written, naming both (`avif`, `android-res`).

## Caching

An output whose work is slow (encoding, transcoding) goes through the cache:

- Its hash covers the source bytes, the output type and every setting that changes the result — never the output path, so outputs with the same settings share one cached file.
- It also covers `context.cacheNamespace` (empty for built-in outputs, `project` for those of `ferryassets.config.ts`) and an `ENCODER_ID` constant (empty in the built-in output), each only when not empty, so the keys of the built-in output never change and a copied output that encodes differently never shares files with it. A copy that changes the encoding sets and bumps its own `ENCODER_ID`.
- The file is written with `writeFileAtomic` to `getCacheFilePath({ cacheDir, hash })` and copied from there to the target, so a restored cache alone fills a fresh checkout.
- Encoders are not byte-for-byte reproducible across CPUs and thread counts, so the target is not overwritten when it already holds the bytes its `ferryassets.lock.json` entry or the cache records (`placeImage`); it returns `lock: { to, fileName, entry }` per file, and `processConfig` writes the lock (`writeLock` from `ferryassets/core`). A lock entry is replaced only when its source hash changes, never because this machine wrote other bytes.
- It returns `{ reused, cache: { hash, entry } }`; the run checks every result against `outputResultSchema` (a hash is hex only, it names a file in the cache) and `ferryAssets` merges the entries into the cache map. Data a manifest needs later (size, placeholder) goes into the entry, so a cached file is never decoded again.

An output that only copies or writes small files (`copy`, the iOS outputs) skips the cache and returns `{ reused: false }` per file.
