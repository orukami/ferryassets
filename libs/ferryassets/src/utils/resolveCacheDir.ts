import { execFileSync } from 'child_process';
import { join, resolve } from 'path';
import { constants } from '../constants.js';

export type ResolveCacheDirArgs = {
  rootDir: string;
  cacheDir?: string;
};

// One cache for the main checkout and every worktree: they all share the git common dir, so a fresh
// worktree reuses everything already encoded. An explicit directory wins (CI caches it as one path);
// outside git the cache falls back to node_modules/.cache like other build tools.
export const resolveCacheDir = ({ rootDir, cacheDir }: ResolveCacheDirArgs) => {
  if (cacheDir) {
    return resolve(cacheDir);
  }

  try {
    const gitCommonDir = execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: rootDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

    return resolve(rootDir, gitCommonDir, constants.CACHE_DIR_NAME);
  } catch {
    return join(rootDir, 'node_modules', '.cache', constants.CACHE_DIR_NAME);
  }
};
