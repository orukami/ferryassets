import { getCacheFilePath, hashFile, writeFileAtomic } from 'ferryassets/core';
import { copyFileSync, existsSync, readFileSync } from 'fs';
import { computeImageHash } from './computeImageHash.js';
import { describeImage } from './describeImage.js';
import { encodeImage } from './encodeImage.js';
import type { AvifOutputParams } from '../types/AvifOutputParams.js';
import type { FerryContext, LockEntry } from 'ferryassets/core';

export type PlaceImageArgs = {
  sourcePath: string;
  targetPath: string;
  params: AvifOutputParams;
  context: FerryContext;
  lockEntry?: LockEntry;
};

// Makes the target hold the AVIF of one source for these settings, touching it as little as possible.
// AVIF encoders write different bytes on another CPU or thread count, so a file already on disk is kept when
// it is the one the lock records for this source (a committed output) or the one the cache holds. Only
// otherwise is it copied from the cache, encoding first when the cache misses. A kept file the cache does not
// have yet is put into the cache, so the next output with the same settings copies these bytes instead of
// encoding different ones.
export const placeImage = async ({ sourcePath, targetPath, params, context, lockEntry }: PlaceImageArgs) => {
  const hash = computeImageHash({ sourcePath, params, cacheNamespace: context.cacheNamespace });
  const cacheFilePath = getCacheFilePath({ cacheDir: context.cacheDir, hash });
  const cached = context.cacheMap.entries[hash] && existsSync(cacheFilePath) ? context.cacheMap.entries[hash] : undefined;

  if (existsSync(targetPath)) {
    const targetHash = hashFile({ path: targetPath });
    const isLocked = lockEntry?.source === hash && lockEntry.output === targetHash;

    if (isLocked || (cached && hashFile({ path: cacheFilePath }) === targetHash)) {
      if (!cached) {
        writeFileAtomic({ path: cacheFilePath, data: readFileSync(targetPath) });
      }

      const entry = cached ?? (await describeImage({ sourcePath, image: targetPath, params }));

      context.cacheMap.entries[hash] = entry;

      return { hash, entry, outputHash: targetHash, reused: true };
    }
  }

  const { entry, reused } = await encodeImage({ sourcePath, hash, params, context });

  copyFileSync(cacheFilePath, targetPath);

  return { hash, entry, outputHash: hashFile({ path: targetPath }), reused };
};
