---
'ferryassets': major
---

Custom output types, stricter configs and clearer errors. The cache and the `ferryassets.lock.json` of the built-in outputs stay valid.

- New: write your own output type with `defineOutput()` from `ferryassets/core` and list it in `ferryassets.config.ts` (or `.mts`, `.js`, `.mjs`) in the repository root. An output with the `type` of a built-in one replaces it, and its cached files are kept apart from the built-in one's.
- Breaking: the package has an `exports` map. Only `ferryassets`, `ferryassets/core`, `ferryassets/package.json` and `ferryassets/schema.json` can be imported, deep imports such as `ferryassets/dist/…` no longer work.
- Breaking: zod 4 is a peer dependency instead of a dependency.
- Breaking: an unknown or misspelled option in a `ferryassets.json` fails the run, and `schema.json` flags it in the editor.
- Breaking: two sources of an `avif` output that become the same file name (`hero.png` and `hero.jpg`) fail the run instead of overwriting each other.
- Fixed: `android-res` with a prefix that ends in `_`, `-` or `.` deletes its own stale files.
- Fixed: absolute target paths on Windows (`C:\…`) are treated as absolute.
- Fixed: a `ferryassets.json` that is not valid JSON, and an output that fails, are reported with the config path and the output type.
- Fixed: one invalid entry in the shared cache map no longer discards the whole map.
