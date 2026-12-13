# ferryassets

Ferry source assets to every place that needs them. Put a `ferryassets.json` next to your source files and say where they go: encoded to AVIF and resized for the web, copied as they are (logos, licenses, videos), or placed into an iOS app. One command runs every config in the repository.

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
- **Editor help.** The `$schema` gives completion and checks for every option.

## Outputs

| `type`        | What it does                                                                                                                                                                                             |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `avif`        | Encodes every image of the directory (`png`, `jpg`, `jpeg`, `webp`, `tiff`) to AVIF, optionally resized, with an optional generated TypeScript manifest (`src`, `width`, `height`, blurred placeholder). |
| `copy`        | Copies listed files as they are to any number of targets.                                                                                                                                                |
| `ios-catalog` | Places every PNG into an Xcode asset catalog, one imageset per image.                                                                                                                                    |
| `ios-bundle`  | Places every PNG into a plain folder of an iOS app target, for `Bundle.main.url(forResource:)`.                                                                                                          |
| `android-res` | Places every image flat into a `drawable-*` or `raw` folder of an Android app, as WebP or PNG with a snake_case resource name.                                                                           |

Paths in `avif` are relative to the config. Targets of `copy`, `ios-catalog`, `ios-bundle` and `android-res` are relative to the repository root, so every checkout writes into its own copy; an absolute path reaches another repository. `ios-catalog` and `ios-bundle` empty their target on every run; `android-res` rewrites only the files of its own prefix.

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

`files` limits the output to some of the sources (names without the extension), `stripNumberPrefix` drops a leading `12-` or `2026-01-31-` from the output name.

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

An Android resource name may contain only `[a-z0-9]` and `_`, so the name is `<prefix>-<file name without extension>` converted to snake_case: lowercased, every run of other characters becomes one `_`, and a name that starts with a digit gets a leading `_`. `app-illustrations` + `Thumbnail-Failed.png` becomes `app_illustrations_thumbnail_failed.webp`.

Several configs may write into one folder. Each output owns only the files that start with its snake_case prefix and `_` (`app_illustrations_`): those are deleted and rewritten on every run, everything else in the folder, including its `.gitignore`, stays. Keep prefixes of outputs that share a folder from being a prefix of one another (`app` and `app-illustrations`). When two sources get the same resource name, the run fails and names both files.

## Cache

| Where                   | Cache directory                                         |
| ----------------------- | ------------------------------------------------------- |
| `--cache-dir <dir>`     | that directory                                          |
| `FERRYASSETS_CACHE_DIR` | that directory                                          |
| inside git              | `<git common dir>/ferryassets`, e.g. `.git/ferryassets` |
| outside git             | `node_modules/.cache/ferryassets`                       |

The cache holds `cache.json` and one file per encoded result. Entries no run used for 30 days are removed.

## Lock

Every config with an `avif` output gets a `ferryassets.lock.json` next to it. Commit it. For each output file it records the hash of the source and settings and the hash of the bytes written:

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

## Command line

```
ferryassets [--root <dir>] [--cache-dir <dir>]
```

`--root` defaults to the top of the current git checkout. From code:

```ts
import { ferryAssets, resolveCacheDir, resolveRootDir } from 'ferryassets';

const rootDir = resolveRootDir({ cwd: process.cwd() });

await ferryAssets({ rootDir, cacheDir: resolveCacheDir({ rootDir }) });
```

## License

MIT
