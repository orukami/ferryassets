import { CacheEntry } from './types/CacheEntry';
import { FerryAssetsSummary } from './types/FerryAssetsSummary';
import { findConfigs } from './utils/findConfigs';
import { processConfig } from './utils/processConfig';
import { readCacheMap } from './utils/readCacheMap';
import { updateCacheMap } from './utils/updateCacheMap';

export type FerryAssetsArgs = {
  rootDir: string;
  cacheDir: string;
};

// Finds every ferryassets.json under the root, runs its outputs and records what the cache served.
export const ferryAssets = async ({ rootDir, cacheDir }: FerryAssetsArgs): Promise<FerryAssetsSummary> => {
  const configs = findConfigs({ directory: rootDir }).sort();
  const context = { rootDir, cacheDir, cacheMap: readCacheMap({ cacheDir }) };

  console.info(`Ferrying assets — found ${configs.length} config(s).\n`);

  const results = (await Promise.all(configs.map((configPath) => processConfig({ configPath, context })))).flat();
  const usedEntries: Record<string, CacheEntry> = {};

  for (const { cache } of results) {
    if (cache) {
      usedEntries[cache.hash] = cache.entry;
    }
  }

  updateCacheMap({ cacheDir, usedEntries });

  const reused = results.filter((result) => result.reused).length;

  console.info(`\nAll done — ${configs.length} config(s), ${results.length} files written, ${reused} from the cache.`);

  return { configs: configs.length, files: results.length, reused };
};
