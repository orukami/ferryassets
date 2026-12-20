import sharp from 'sharp';
import { constants } from '../constants.js';
import type { AvifOutputParams } from '../types/AvifOutputParams.js';
import type { CacheEntry } from 'ferryassets/core';

export type DescribeImageArgs = {
  sourcePath: string;
  image: string | Buffer;
  params: AvifOutputParams;
};

// The cache entry of one encoded image: its size read from the encoded file, and the placeholder made from
// the source when the manifest asks for one.
export const describeImage = async ({ sourcePath, image, params }: DescribeImageArgs) => {
  const metadata = await sharp(image).metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error(`avif — could not read the size of the image encoded from ${sourcePath}`);
  }

  const entry: CacheEntry = { width: metadata.width, height: metadata.height, lastUsedAt: '' };

  if (params.manifest?.lqip) {
    const lqipBuffer = await sharp(sourcePath).resize({ width: constants.LQIP_WIDTH }).webp({ quality: 40 }).toBuffer();
    entry.lqip = `data:image/webp;base64,${lqipBuffer.toString('base64')}`;
  }

  return entry;
};
