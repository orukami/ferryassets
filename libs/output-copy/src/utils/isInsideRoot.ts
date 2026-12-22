import { isAbsolute, relative, sep } from 'path';

export type IsInsideRootArgs = {
  rootDir: string;
  path: string;
};

// Whether an absolute path lies in the repository. A target outside it belongs to another repository that may
// be missing on this machine, so only a target inside it is expected to exist in every checkout.
export const isInsideRoot = ({ rootDir, path }: IsInsideRootArgs) => {
  const relativePath = relative(rootDir, path);

  return relativePath !== '..' && !relativePath.startsWith(`..${sep}`) && !isAbsolute(relativePath);
};
