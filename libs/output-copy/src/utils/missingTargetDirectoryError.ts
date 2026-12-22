import { dirname, relative } from 'path';

export type MissingTargetDirectoryErrorArgs = {
  rootDir: string;
  targetPath: string;
};

// The error for a target in the repository whose directory is missing. Such a directory is usually ignored by
// git, so it exists where the output ran before but not in a fresh checkout, a new worktree or CI.
export const missingTargetDirectoryError = ({ rootDir, targetPath }: MissingTargetDirectoryErrorArgs) => {
  const directory = relative(rootDir, dirname(targetPath));
  const target = relative(rootDir, targetPath);

  return new Error(`copy — target directory not found: ${directory} (needed for ${target}). Create it and keep a tracked file in it, such as .gitkeep, so it also exists in a fresh checkout.`);
};
