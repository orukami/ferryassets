# ferryassets

## 1.4.0

### Minor Changes

- c6e4189: `ios-catalog` and `ios-bundle` can write a Swift enum of their images with `manifest`: one case per image with its `ImageResource` (catalog) or bundle URL (bundle), so a deleted or renamed image stops the app from compiling. `ferryassets/core` exports `writeSwiftManifest`.

## 1.3.0

### Minor Changes

- 2004056: `copy` fails the run when the directory of a target inside the repository is missing, instead of skipping it with a warning: such a directory is usually ignored by git and missing in a fresh checkout. Create it and keep a tracked file in it, such as `.gitkeep`. A target outside the repository is still skipped with a warning.

## 1.2.0

### Minor Changes

- 8008166: `copy` can copy every file of its directory into one folder with `to`, filtered by `include` and `exclude` globs, and removes the copy of a deleted source on the next run (recorded in `ferryassets.lock.json`). `ferryassets/core` exports `listFolderFiles`.

## 1.1.0

### Minor Changes

- b12b8f4: New output type `manifest-ts`: lists the files of a folder in a generated TypeScript manifest, filtered with `include` and `exclude` globs.

## 1.0.0

### Major Changes

- 937b764: Custom output types, stricter configs and clearer errors. The cache and the `ferryassets.lock.json` of the built-in outputs stay valid.

  - New: write your own output type with `defineOutput()` from `ferryassets/core` and list it in `ferryassets.config.ts` (or `.mts`, `.js`, `.mjs`) in the repository root. An output with the `type` of a built-in one replaces it, and its cached files are kept apart from the built-in one's.
  - Breaking: the package has an `exports` map. Only `ferryassets`, `ferryassets/core`, `ferryassets/package.json` and `ferryassets/schema.json` can be imported, deep imports such as `ferryassets/dist/…` no longer work.
  - Breaking: zod 4 is a peer dependency instead of a dependency.
  - Breaking: an unknown or misspelled option in a `ferryassets.json` fails the run, and `schema.json` flags it in the editor.
  - Breaking: two sources of an `avif` output that become the same file name (`hero.png` and `hero.jpg`) fail the run instead of overwriting each other.
  - Fixed: `android-res` with a prefix that ends in `_`, `-` or `.` deletes its own stale files.
  - Fixed: absolute target paths on Windows (`C:\…`) are treated as absolute.
  - Fixed: a `ferryassets.json` that is not valid JSON, and an output that fails, are reported with the config path and the output type.
  - Fixed: one invalid entry in the shared cache map no longer discards the whole map.

## 0.2.1

### Patch Changes

- cc9d965: Add the `android-res` output type: places images flat into a `drawable-*` or `raw` folder of an Android app as WebP or PNG with a snake_case resource name, and rewrites only the files of its own prefix.

## 0.2.0

### Minor Changes

- a3eebe4: `avif` outputs are recorded in a `ferryassets.lock.json` next to their config (commit it): a file that matches its entry is kept as it is, so committed outputs stay byte-identical on every machine and nothing is encoded with an empty cache.
