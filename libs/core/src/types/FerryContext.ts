import type { CacheMap } from './CacheMap.js';

// What every output of one run shares: where the repository is, where the cache is, and the cache map as
// it was when the run started plus what this run has put into the cache since.
export type FerryContext = {
  rootDir: string;
  cacheDir: string;
  cacheMap: CacheMap;
  // Mixed into the cache key of every cached file: empty for the built-in outputs, `project` for the
  // outputs of `ferryassets.config.ts`. A copied and edited built-in output then never gets files the
  // original encoded, and never hands its own files to the original in another checkout.
  cacheNamespace: string;
};
