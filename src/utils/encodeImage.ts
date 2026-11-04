import { existsSync } from 'fs';
import sharp from 'sharp';
import { constants } from '../constants';
import { computeImageHash } from './computeImageHash';
import { getCacheFilePath } from './getCacheFilePath';
import { writeFileAtomic } from './writeFileAtomic';
import type { AvifOutputParams } from '../types/AvifOutputParams';
import { CacheEntry } from '../types/CacheEntry';
import { FerryContext } from '../types/FerryContext';

export type EncodeImageArgs = {
  sourcePath: string;
  params: AvifOutputParams;
  context: FerryContext;
};

// Returns the cached AVIF of one source for these settings, encoding it first when the cache does not
// have it yet. Both the map entry and the file have to be there: a file without an entry is one another
// run is still writing, an entry without a file one that was pruned.
export const encodeImage = async ({ sourcePath, params, context }: EncodeImageArgs) => {
  const hash = computeImageHash({ sourcePath, params });
  const cacheFilePath = getCacheFilePath({ cacheDir: context.cacheDir, hash });
  const cached = context.cacheMap.entries[hash];

  if (cached && existsSync(cacheFilePath)) {
    return { hash, cacheFilePath, entry: cached, reused: true };
  }

  const resizeOptions = params.height
    ? { width: params.width, height: params.height, fit: params.fit, ...(params.transparent ? { background: { r: 0, g: 0, b: 0, alpha: 0 } } : {}) }
    : { width: params.width };

  // Without a target size the source is only re-encoded, never resized.
  const image = params.width || params.height ? sharp(sourcePath).resize(resizeOptions) : sharp(sourcePath);
  const buffer = await image.avif({ quality: params.quality, effort: constants.AVIF_EFFORT }).toBuffer();
  const metadata = await sharp(buffer).metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error(`avif — could not read the size of the image encoded from ${sourcePath}`);
  }

  const entry: CacheEntry = { width: metadata.width, height: metadata.height, lastUsedAt: '' };

  if (params.manifest?.lqip) {
    const lqipBuffer = await sharp(sourcePath).resize({ width: constants.LQIP_WIDTH }).webp({ quality: 40 }).toBuffer();
    entry.lqip = `data:image/webp;base64,${lqipBuffer.toString('base64')}`;
  }

  writeFileAtomic({ path: cacheFilePath, data: buffer });

  return { hash, cacheFilePath, entry, reused: false };
};
