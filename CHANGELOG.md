# ferryassets

## 0.2.1

### Patch Changes

- cc9d965: Add the `android-res` output type: places images flat into a `drawable-*` or `raw` folder of an Android app as WebP or PNG with a snake_case resource name, and rewrites only the files of its own prefix.

## 0.2.0

### Minor Changes

- a3eebe4: `avif` outputs are recorded in a `ferryassets.lock.json` next to their config (commit it): a file that matches its entry is kept as it is, so committed outputs stay byte-identical on every machine and nothing is encoded with an empty cache.
