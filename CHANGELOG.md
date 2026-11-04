# ferryassets

## 0.2.0

### Minor Changes

- a3eebe4: `avif` outputs are recorded in a `ferryassets.lock.json` next to their config (commit it): a file that matches its entry is kept as it is, so committed outputs stay byte-identical on every machine and nothing is encoded with an empty cache.
