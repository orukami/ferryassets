import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { constants } from '../constants.js';
import type { AvifOutputParams } from '../types/AvifOutputParams.js';

export type ComputeImageHashArgs = {
  sourcePath: string;
  params: AvifOutputParams;
  cacheNamespace: string;
};

// Fingerprints one image as the encoder sees it: the source bytes plus every setting that changes the
// result, and what tells this code apart from another copy of it (the run's cache namespace and
// `ENCODER_ID`). Miss one and a changed setting would silently keep serving the stale file. The output path
// is left out on purpose — two outputs with the same settings share one cached file.
export const computeImageHash = ({ sourcePath, params, cacheNamespace }: ComputeImageHashArgs) => {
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
        // Left out when empty, so the keys (and the committed lock entries) of the built-in output stay those
        // of earlier versions.
        ...(cacheNamespace ? { cacheNamespace } : {}),
        ...(constants.ENCODER_ID ? { encoderId: constants.ENCODER_ID } : {}),
      }),
    )
    .digest('hex');
};
