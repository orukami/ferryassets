# Rebase rules (ferryassets)

Repository-specific rules for the global `/rebase-main`, which `/merge-worktree-to-main` composes. They come on top of the generic rules there and win where they differ. During a rebase `--ours` is the main branch and `--theirs` is the worktree branch.

## Conflict rules

- **`CHANGELOG.md` and the `package.json` version written by `pnpm version-packages`** — the higher version wins, and both sides' changelog entries are kept, newest first.
- **`.changeset/*.md`** — the files have unique names and rarely conflict. When one side deleted a changeset that `pnpm version-packages` used up on the main branch, take the deletion.
- **`pnpm-lock.yaml`** — take the main branch's version, then run `pnpm install` so the branch's `package.json` changes are added back.
