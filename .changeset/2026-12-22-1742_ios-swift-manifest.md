---
'ferryassets': minor
---

`ios-catalog` and `ios-bundle` can write a Swift enum of their images with `manifest`: one case per image with its `ImageResource` (catalog) or bundle URL (bundle), so a deleted or renamed image stops the app from compiling. `ferryassets/core` exports `writeSwiftManifest`.
