import { cacheEntrySchema } from 'ferryassets/core';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { z } from 'zod';
import { constants } from '../constants.js';
import type { CacheMap } from 'ferryassets/core';

export type ReadCacheMapArgs = {
  cacheDir: string;
};

// Loads the cache map, or an empty one when it is missing, unreadable or of another version. An entry that
// no longer matches the schema is dropped on its own, so one bad entry cannot make every checkout lose the
// whole map. Never throws — the worst a lost map can do is force a re-encode.
export const readCacheMap = ({ cacheDir }: ReadCacheMapArgs): CacheMap => {
  const path = join(cacheDir, constants.CACHE_MAP_NAME);

  if (!existsSync(path)) {
    return { version: constants.CACHE_MAP_VERSION, entries: {} };
  }

  try {
    const parsed = z.object({ version: z.literal(constants.CACHE_MAP_VERSION), entries: z.record(z.string(), z.unknown()) }).safeParse(JSON.parse(readFileSync(path, 'utf8')));

    if (!parsed.success) {
      return { version: constants.CACHE_MAP_VERSION, entries: {} };
    }

    const entries: CacheMap['entries'] = {};

    for (const [hash, value] of Object.entries(parsed.data.entries)) {
      const entry = cacheEntrySchema.safeParse(value);

      if (entry.success && /^[0-9a-f]+$/.test(hash)) {
        entries[hash] = entry.data;
      }
    }

    return { version: constants.CACHE_MAP_VERSION, entries };
  } catch {
    return { version: constants.CACHE_MAP_VERSION, entries: {} };
  }
};
