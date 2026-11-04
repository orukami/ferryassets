import type { CacheEntry } from './CacheEntry';

// What an output reports for one file it wrote. `cache` is set only by outputs that keep their files in the
// cache; the others still count towards the run summary.
export type OutputResult = {
  reused: boolean;
  cache?: { hash: string; entry: CacheEntry };
};
