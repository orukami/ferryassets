import { existsSync } from 'fs';
import sharp from 'sharp';
import { constants } from '../constants';
import { describeImage } from './describeImage';
import { getCacheFilePath } from './getCacheFilePath';
import { writeFileAtomic } from './writeFileAtomic';
import type { AvifOutputParams } from '../types/AvifOutputParams';
import { FerryContext } from '../types/FerryContext';

export type EncodeImageArgs = {
  sourcePath: string;
  hash: string;
  params: AvifOutputParams;
  context: FerryContext;
};

// Returns the cached AVIF of one source for these settings, encoding it first when the cache does not
// have it yet. Both the map entry and the file have to be there: a file without an entry is one another
// run is still writing, an entry without a file one that was pruned.
export const encodeImage = async ({ sourcePath, hash, params, context }: EncodeImageArgs) => {
  const cacheFilePath = getCacheFilePath({ cacheDir: context.cacheDir, hash });
  const cached = context.cacheMap.entries[hash];

  if (cached && existsSync(cacheFilePath)) {
    return { cacheFilePath, entry: cached, reused: true };
  }

  const resizeOptions = params.height
    ? { width: params.width, height: params.height, fit: params.fit, ...(params.transparent ? { background: { r: 0, g: 0, b: 0, alpha: 0 } } : {}) }
    : { width: params.width };

  // Without a target size the source is only re-encoded, never resized.
  const image = params.width || params.height ? sharp(sourcePath).resize(resizeOptions) : sharp(sourcePath);
  const buffer = await image.avif({ quality: params.quality, effort: constants.AVIF_EFFORT }).toBuffer();
  const entry = await describeImage({ sourcePath, image: buffer, params });

  writeFileAtomic({ path: cacheFilePath, data: buffer });

  // Later outputs of this run with the same settings copy this file instead of encoding it again.
  context.cacheMap.entries[hash] = entry;

  return { cacheFilePath, entry, reused: false };
};
