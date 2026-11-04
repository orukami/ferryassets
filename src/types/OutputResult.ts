import type { CacheEntry } from './CacheEntry';
import type { LockEntry } from './LockEntry';

// What an output reports for one file it wrote. `cache` is set only by outputs that keep their files in the
// cache, `lock` only by those whose files are recorded in `ferryassets.lock.json`; the others still count
// towards the run summary.
export type OutputResult = {
  reused: boolean;
  cache?: { hash: string; entry: CacheEntry };
  lock?: { to: string; fileName: string; entry: LockEntry };
};
