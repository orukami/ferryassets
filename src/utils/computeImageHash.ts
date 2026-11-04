import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { constants } from '../constants';
import type { AvifOutputParams } from '../types/AvifOutputParams';

export type ComputeImageHashArgs = {
  sourcePath: string;
  params: AvifOutputParams;
};

// Fingerprints one image as the encoder sees it: the source bytes plus every setting that changes the
// result. Miss one and a changed setting would silently keep serving the stale file. The output path is
// left out on purpose — two outputs with the same settings share one cached file.
export const computeImageHash = ({ sourcePath, params }: ComputeImageHashArgs) => {
  return createHash('sha1')
    .update(readFileSync(sourcePath))
    .update(
      JSON.stringify({
        type: params.type,
        width: params.width,
        height: params.height,
        fit: params.fit,
        transparent: params.transparent,
        quality: params.quality,
        lqip: params.manifest?.lqip ?? false,
        avifEffort: constants.AVIF_EFFORT,
        lqipWidth: constants.LQIP_WIDTH,
      }),
    )
    .digest('hex');
};
