import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { constants } from '../constants';
import { cacheMapSchema } from '../schemas/cacheMapSchema';
import { CacheMap } from '../types/CacheMap';

export type ReadCacheMapArgs = {
  cacheDir: string;
};

// Loads the cache map, or an empty one when it is missing, unreadable or no longer matches the schema.
// Never throws — the worst a lost map can do is force a full re-encode.
export const readCacheMap = ({ cacheDir }: ReadCacheMapArgs): CacheMap => {
  const path = join(cacheDir, constants.CACHE_MAP_NAME);

  if (!existsSync(path)) {
    return { version: constants.CACHE_MAP_VERSION, entries: {} };
  }

  try {
    const parsed = cacheMapSchema.safeParse(JSON.parse(readFileSync(path, 'utf8')));

    return parsed.success ? parsed.data : { version: constants.CACHE_MAP_VERSION, entries: {} };
  } catch {
    return { version: constants.CACHE_MAP_VERSION, entries: {} };
  }
};
