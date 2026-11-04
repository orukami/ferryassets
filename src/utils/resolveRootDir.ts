import { execFileSync } from 'child_process';

export type ResolveRootDirArgs = {
  cwd: string;
};

// The repository the configs are searched in: the top of the git checkout the command runs in, so it
// works from any subdirectory, or the directory itself outside git.
export const resolveRootDir = ({ cwd }: ResolveRootDirArgs) => {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return cwd;
  }
};
