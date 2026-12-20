import type { FerryAssetsSummary } from './types/FerryAssetsSummary.js';
import { findConfigs } from './utils/findConfigs.js';
import { mergeOutputs } from './utils/mergeOutputs.js';
import { processConfig } from './utils/processConfig.js';
import { readCacheMap } from './utils/readCacheMap.js';
import { updateCacheMap } from './utils/updateCacheMap.js';
import type { CacheEntry, OutputDefinition } from 'ferryassets/core';

export type FerryAssetsArgs = {
  rootDir: string;
  cacheDir: string;
  // Output types to add to the built-in ones, or to replace one of them with the same `type`.
  outputs?: OutputDefinition[];
};

// Finds every ferryassets.json under the root, runs its outputs and records what the cache served.
export const ferryAssets = async ({ rootDir, cacheDir, outputs = [] }: FerryAssetsArgs): Promise<FerryAssetsSummary> => {
  const configs = findConfigs({ directory: rootDir }).sort();
  const context = { rootDir, cacheDir, cacheMap: readCacheMap({ cacheDir }), cacheNamespace: '' };
  const outputsByType = mergeOutputs({ outputs });

  console.info(`Ferrying assets — found ${configs.length} config(s).\n`);

  const results = (await Promise.all(configs.map((configPath) => processConfig({ configPath, context, outputsByType })))).flat();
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
