# ferryassets

Ferry source assets to every place that needs them. Put a `ferryassets.json` next to your source files and say where they go: encoded to AVIF and resized for the web, copied as they are (logos, licenses, videos), or placed into an iOS or Android app. One command runs every config in the repository, and an output type it does not have you can write yourself.

```bash
npx ferryassets
```

```json
{
  "$schema": "https://unpkg.com/ferryassets/schema.json",
  "outputs": [
    { "type": "avif", "to": "../../apps/site/public/blog", "width": 1400, "quality": 85 },
    { "type": "copy", "files": { "LICENSE": { "to": ["apps/site/public/LICENSE", "apps/docs/LICENSE"] } } }
  ]
}
```

## Why ferryassets

- **Sources in one place.** The PNG, the logo or the license lives once, next to its config. Every app gets its own copy in the format and size it needs, and the copies stay out of git.
- **Encoded once.** Every encoded file is cached under a hash of its source and settings. An unchanged image is copied out of the cache instead of being encoded again.
- **One cache for every worktree.** The cache lives in the git common dir (`.git/ferryassets`), so the main checkout and all its worktrees share it. A new worktree builds its images in seconds.
- **Same files on every machine.** AVIF encoders write different bytes on another CPU or thread count, even with the same version. `ferryassets.lock.json` records what each output was made from and which bytes it holds, so a committed output stays untouched on a Mac, Linux or Windows machine until its source or settings change.
- **Branch-safe.** Two branches with different versions of the same image each find their own version in the shared cache, also when they build at the same time.
- **Editor help.** The `$schema` gives completion and checks for every option. An option the run does not know fails it, so a typo never goes unnoticed.

## Outputs

| `type`        | What it does                                                                                                                                                                                             |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `avif`        | Encodes every image of the directory (`png`, `jpg`, `jpeg`, `webp`, `tiff`) to AVIF, optionally resized, with an optional generated TypeScript manifest (`src`, `width`, `height`, blurred placeholder). |
| `copy`        | Copies listed files as they are to any number of targets, or every file of the directory into one folder (`to`, with `include` and `exclude` globs), removing the copy of a deleted source.              |
| `ios-catalog` | Places every PNG into an Xcode asset catalog, one imageset per image; `manifest` writes a Swift enum of them.                                                                                            |
| `ios-bundle`  | Places every PNG into a plain folder of an iOS app target, for `Bundle.main.url(forResource:)`; `manifest` writes a Swift enum of them.                                                                  |
| `android-res` | Places every image flat into a `drawable-*` or `raw` folder of an Android app, as WebP or PNG with a snake_case resource name.                                                                           |
| `manifest-ts` | Lists the files of a folder in a generated TypeScript manifest (`src`, and `width` and `height` of images), filtered with `include` and `exclude` globs.                                                 |

Paths in `avif` and `manifest-ts` (its `path`) are relative to the config. Targets of `copy`, `ios-catalog`, `ios-bundle` and `android-res` are relative to the repository root, so every checkout writes into its own copy; an absolute path reaches another repository. `ios-catalog` and `ios-bundle` empty their target on every run; `android-res` rewrites only the files of its own prefix.

### avif

```json
{
  "type": "avif",
  "to": "../public/illustrations",
  "width": 600,
  "height": 600,
  "fit": "contain",
  "transparent": true,
  "quality": 80,
  "manifest": {
    "path": "../src/generated/illustrations.ts",
    "exportName": "illustrations",
    "typeName": "Illustration",
    "srcPrefix": "/illustrations/",
    "lqip": true
  }
}
```

`files` limits the output to some of the sources (names without the extension), `stripNumberPrefix` drops a leading `12-` or `2026-01-31-` from the output name. When two sources end up with the same output name (`hero.png` and `hero.jpg`, or `01-hero.png` and `02-hero.png` with `stripNumberPrefix`), the run fails and names both files.

### copy

```json
{ "type": "copy", "to": "apps/site/public/email", "include": ["*.png", "*.jpg"], "exclude": ["draft-*"] }
```

Copies every file directly in the config's directory into `to` (relative to the repository root, or absolute), so a new file needs no change of the config. Without `include` every file but dotfiles, `ferryassets.json` and `ferryassets.lock.json` is copied; `exclude` wins. The copies are recorded in `ferryassets.lock.json`, so when a source is deleted the next run removes its copy as well, and a `manifest-ts` listed after it drops the entry. A copy changed by hand is kept with a warning. The other form, `files`, lists each file with its own targets (see the example at the top); one output uses either `files` or `to`.

### manifest-ts

```json
{
  "type": "manifest-ts",
  "folder": "apps/site/public/icons",
  "path": "../src/generated/icons.ts",
  "exportName": "icons",
  "typeName": "Icon",
  "srcPrefix": "/icons/",
  "include": ["*.svg"],
  "exclude": ["draft-*"]
}
```

Writes a TypeScript file with one entry per file of `folder`, so code uses `icons.apple.src` instead of a string path, and a removed file stops type-checking where it is used. `folder` is relative to the repository root (or absolute); only the files directly in it are listed. `include` and `exclude` take glob patterns of file names (`*.svg`, `logo.png`, `icon-*`); without `include` every file but dotfiles is listed, and `exclude` wins. `size: false` leaves out `width` and `height`. `srcPrefix` may be a whole URL (`https://example.com/icons/`) for files that code outside the site refers to; the domain is then written into the generated file.

The key is the file name without its extension; two files with the same key (`logo.svg`, `logo.png`) fail the run, naming both. List it after the outputs that fill the folder in the same config; separate configs run at the same time.

### android-res

```json
{
  "type": "android-res",
  "to": "apps/android/app/src/main/res/drawable-nodpi",
  "prefix": "app-illustrations",
  "format": "webp",
  "quality": 90,
  "width": 1024,
  "files": ["loading", "error"],
  "stripNumberPrefix": false
}
```

`to` is a `drawable-*` or `raw` folder directly in a `res` folder (use `raw` for files the code opens as bytes). `format` is `webp` (default) or `png`; a WebP is lossy at `quality`, and `100` means lossless. AVIF is not offered, because aapt2 does not take it as a drawable resource. `width` is the maximum width (never enlarged), `files` and `stripNumberPrefix` work as in `avif`.

An Android resource name may contain only `[a-z0-9]` and `_`, so the name is `<prefix>-<file name without extension>` converted to `snake_case`: lowercased, every run of other characters becomes one `_`, and a name that starts with a digit gets a leading `_`. `app-illustrations` + `Thumbnail-Failed.png` becomes `app_illustrations_thumbnail_failed.webp`.

Several configs may write into one folder. Each output owns only the files that start with its `snake_case` prefix and `_` (`app_illustrations_`, also for a prefix written as `app_illustrations_` or `app-illustrations-`): those are deleted and rewritten on every run, everything else in the folder, including its `.gitignore`, stays. Keep prefixes of outputs that share a folder from being a prefix of one another (`app` and `app-illustrations`). When two sources get the same resource name, the run fails and names both files.

## Cache

| Where                   | Cache directory                                         |
| ----------------------- | ------------------------------------------------------- |
| `--cache-dir <dir>`     | that directory                                          |
| `FERRYASSETS_CACHE_DIR` | that directory                                          |
| inside git              | `<git common dir>/ferryassets`, e.g. `.git/ferryassets` |
| outside git             | `node_modules/.cache/ferryassets`                       |

The cache holds `cache.json` and one file per encoded result. Entries no run used for 30 days are removed.

## Lock

Every config with an `avif` output or a `copy` output with `to` gets a `ferryassets.lock.json` next to it. Commit it. For each output file it records the hash of the source and settings and the hash of the bytes written:

```json
{
  "version": 1,
  "outputs": {
    "../public/images": {
      "hero.avif": { "source": "3f1c…", "output": "9a07…" }
    }
  }
}
```

An output file that matches its lock entry, or the cached file, is kept as it is and nothing is encoded, also with an empty cache; the file then goes into the cache for other outputs with the same settings. The lock changes only when a source, a setting or the list of files does, so outputs that are not committed do not make it churn between machines.

On CI, cache the directory between runs. With GitHub Actions:

```yaml
- uses: actions/cache@v4
  with:
    path: .git/ferryassets
    key: ${{ runner.os }}-ferryassets-${{ hashFiles('**/ferryassets.json', '**/sources/**') }}
    restore-keys: |
      ${{ runner.os }}-ferryassets-
```

## Your own output types

An output type is a zod schema of its settings and a `run` function, made with `defineOutput()` from `ferryassets/core`. The built-in ones are written the same way, each in its own folder of this repository (`libs/output-avif`, `libs/output-copy`, …). To change one, copy its `src` folder into your project and edit it; to add a new one, start from the closest one.

```ts
// tools/stamp/stampOutput.ts
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineOutput } from 'ferryassets/core';
import { z } from 'zod';

export const stampOutput = defineOutput({
  schema: z.strictObject({
    type: z.literal('stamp'),
    to: z.string().describe('File to write, relative to the config file.'),
    text: z.string(),
  }),
  run: async ({ sourceDir, params }) => {
    writeFileSync(resolve(sourceDir, params.to), params.text);

    return [{ reused: false }];
  },
});
```

List it in `ferryassets.config.ts` in the repository root (`.mts`, `.js` and `.mjs` work too). TypeScript runs as it is, without a build step, and `ferryassets` and `ferryassets/core` in it always mean the ferryassets that runs it, also when it is not installed in the root. `zod` and other packages it imports come from your project, so install zod where the config can find it (the root of a monorepo). The `.js` extension finds the `.ts` file and keeps the import valid for any `moduleResolution`:

```ts
// ferryassets.config.ts
import { defineConfig } from 'ferryassets';
import { stampOutput } from './tools/stamp/stampOutput.js';

export default defineConfig({ outputs: [stampOutput] });
```

Every `ferryassets.json` can then use `{ "type": "stamp", "to": "VERSION", "text": "1.0" }`. An output with the `type` of a built-in one replaces it; two outputs with the same `type`, a misspelled key or a missing default export fail the run. Use `z.strictObject` like the built-in outputs, so a misspelled option in a `ferryassets.json` fails too.

`run` gets the config's directory (`sourceDir`), the parsed settings (`params`) and the run (`context`: `rootDir`, `cacheDir`, `cacheMap`, `cacheNamespace`), and returns one result per file it wrote: `{ reused, cache?, lock? }`, checked by the run (`outputResultSchema`). When it throws, the run stops and names the config and the `type`. `ferryassets/core` also exports the helpers the built-in outputs use: `listSourceFiles`, `listFolderFiles`, `resolveInsideRoot` (for an output that empties its target), `stripNumberPrefix`, `writeFileAtomic`, `getCacheFilePath`, `hashFile`, `readLock` and `writeLock`.

A copied output needs ferryassets 1.0 or later and the packages its `package.json` lists (`sharp`, `zod`). zod is a peer dependency of ferryassets (zod 4), so your schemas and the run use the same copy of it.

An output that caches its files mixes `context.cacheNamespace` into its cache key, as `avif` does: outputs from `ferryassets.config.ts` get `project`, so a copy of `avif` never reuses or overwrites what the built-in one cached, also in other worktrees. When you change how a copy of `avif` encodes, set `ENCODER_ID` in its `constants.ts` to a new value (`'my-avif-1'`, then `'my-avif-2'`, …), so neither the cache nor `ferryassets.lock.json` keeps serving files of the old code.

`schema.json` describes only the built-in output types, so an editor flags your own `type` in a `ferryassets.json`; the run itself checks it against your schema.

## Command line

```
ferryassets [--root <dir>] [--cache-dir <dir>]
```

`--root` defaults to the top of the current git checkout; `ferryassets.config.ts` is read from there. From code:

```ts
import { ferryAssets, loadProjectConfig, resolveCacheDir, resolveRootDir } from 'ferryassets';

const rootDir = resolveRootDir({ cwd: process.cwd() });
const { outputs } = await loadProjectConfig({ rootDir });

await ferryAssets({ rootDir, cacheDir: resolveCacheDir({ rootDir }), outputs });
```

## License

MIT
