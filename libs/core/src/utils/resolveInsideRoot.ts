import { isAbsolute, relative, resolve, sep } from 'path';

export type ResolveInsideRootArgs = {
  outputType: string;
  rootDir: string;
  path: string;
};

// Resolves the target of an output that empties it before writing: a path relative to the repository root
// (so every checkout writes into its own copy) or an absolute one into another repository (`C:\…` on
// Windows too). A relative path that climbs out of the repository, or lands on the root itself, fails the
// run instead of reaching an unrelated directory.
export const resolveInsideRoot = ({ outputType, rootDir, path }: ResolveInsideRootArgs) => {
  if (isAbsolute(path)) {
    return path;
  }

  const targetPath = resolve(rootDir, path);
  const relativePath = relative(rootDir, targetPath);

  if (!relativePath || relativePath === '..' || relativePath.startsWith(`..${sep}`)) {
    throw new Error(`${outputType} — the path must stay inside the repository: ${path}`);
  }

  return targetPath;
};
