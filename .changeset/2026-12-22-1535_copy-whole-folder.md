---
'ferryassets': minor
---

`copy` can copy every file of its directory into one folder with `to`, filtered by `include` and `exclude` globs, and removes the copy of a deleted source on the next run (recorded in `ferryassets.lock.json`). `ferryassets/core` exports `listFolderFiles`.
