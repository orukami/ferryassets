import { rmSync } from 'fs';
import { DateTime } from 'luxon';
import { join } from 'path';
import { constants } from '../constants';
import { getCacheFilePath } from './getCacheFilePath';
import { readCacheMap } from './readCacheMap';
import { writeFileAtomic } from './writeFileAtomic';
import { CacheEntry } from '../types/CacheEntry';
import { CacheMap } from '../types/CacheMap';

export type UpdateCacheMapArgs = {
  cacheDir: string;
  usedEntries: Record<string, CacheEntry>;
};

// Merges what this run used into the map on disk instead of replacing it: other checkouts share the cache
// and their entries must survive a run that does not need them. The map is read again here, not reused
// from the start of the run, so a run that finished in the meantime is not overwritten. Entries nobody used
// for `CACHE_ENTRY_TTL` are dropped with their files, which keeps the shared cache from growing forever.
export const updateCacheMap = ({ cacheDir, usedEntries }: UpdateCacheMapArgs) => {
  const current = readCacheMap({ cacheDir });
  const now = DateTime.now();
  const merged: CacheMap['entries'] = { ...current.entries };

  for (const [hash, entry] of Object.entries(usedEntries)) {
    merged[hash] = { ...entry, lastUsedAt: now.toISO() };
  }

  const entries: CacheMap['entries'] = {};

  for (const hash of Object.keys(merged).sort()) {
    if (DateTime.fromISO(merged[hash].lastUsedAt) < now.minus(constants.CACHE_ENTRY_TTL)) {
      rmSync(getCacheFilePath({ cacheDir, hash }), { force: true });
      continue;
    }

    entries[hash] = merged[hash];
  }

  writeFileAtomic({
    path: join(cacheDir, constants.CACHE_MAP_NAME),
    data: `${JSON.stringify({ version: constants.CACHE_MAP_VERSION, entries } satisfies CacheMap, null, 2)}\n`,
  });
};
