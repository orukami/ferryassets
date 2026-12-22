import { extname } from 'path';
import sharp from 'sharp';
import { constants } from '../constants.js';

export type ReadImageSizeArgs = {
  path: string;
};

// The size an image is displayed at (an SVG's from its `width`/`height` or `viewBox`, a photo's after its EXIF
// rotation), or nothing for a file that is not an image or whose size cannot be read.
export const readImageSize = async ({ path }: ReadImageSizeArgs) => {
  if (!constants.SIZED_EXTENSIONS.includes(extname(path).toLowerCase())) {
    return undefined;
  }

  try {
    const metadata = await sharp(path).metadata();
    const { width, height } = metadata.autoOrient ?? metadata;

    return width && height ? { width, height } : undefined;
  } catch (error) {
    console.warn(`  manifest-ts — could not read the size of ${path}: ${error instanceof Error ? error.message : error}`);

    return undefined;
  }
};
