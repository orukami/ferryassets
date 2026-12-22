---
'ferryassets': major
---

`copy` fails the run when the directory of a target inside the repository is missing, instead of skipping it with a warning: such a directory is usually ignored by git and missing in a fresh checkout. Create it and keep a tracked file in it, such as `.gitkeep`. A target outside the repository is still skipped with a warning.
