import type { CacheMap } from './CacheMap';

// What every output of one run shares: where the repository is, where the cache is, and the cache map as
// it was when the run started plus what this run has put into the cache since.
export type FerryContext = {
  rootDir: string;
  cacheDir: string;
  cacheMap: CacheMap;
};
