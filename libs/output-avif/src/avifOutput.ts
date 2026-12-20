import { defineOutput, listSourceFiles, readLock, stripNumberPrefix } from 'ferryassets/core';
import { mkdirSync } from 'fs';
import { parse, resolve } from 'path';
import { constants } from './constants.js';
import { avifOutputSchema } from './schemas/avifOutputSchema.js';
import type { ManifestEntry } from './types/ManifestEntry.js';
import { placeImage } from './utils/placeImage.js';
import { writeManifest } from './utils/writeManifest.js';

// Encodes every image of the source directory into an AVIF for the web, optionally resized, with an
// optional generated TypeScript manifest. Every file goes through the cache, so a restored cache alone fills
// a fresh checkout, and is recorded in the lock, so a committed file stays as it is on every machine.
export const avifOutput = defineOutput({
  schema: avifOutputSchema,
  run: async ({ sourceDir, params, context }) => {
    const outputDir = resolve(sourceDir, params.to);
    const images = listSourceFiles({ outputType: 'avif', sourceDir, extensions: constants.IMAGE_EXTENSIONS, files: params.files }).map((source) => {
      const { name } = parse(source);
      const key = params.stripNumberPrefix ? stripNumberPrefix({ name }) : name;

      return { source, key, fileName: `${key}.avif` };
    });

    // Two sources written to one file (`hero.png` and `hero.jpg`, or `01-hero` and `02-hero` with
    // `stripNumberPrefix`) would overwrite each other in a different order on every run.
    for (const [index, image] of images.entries()) {
      const other = images.slice(0, index).find((candidate) => candidate.fileName === image.fileName);

      if (other) {
        throw new Error(`avif — ${other.source} and ${image.source} both become ${image.fileName}`);
      }
    }

    mkdirSync(outputDir, { recursive: true });

    const lock = readLock({ sourceDir }).outputs[params.to] ?? {};

    // sharp runs on libvips' threadpool, so all images of an output are encoded concurrently.
    const results = await Promise.all(
      images.map(async ({ source, key, fileName }) => {
        const lockEntry = lock[fileName];
        const { hash, entry, outputHash, reused } = await placeImage({ sourcePath: resolve(sourceDir, source), targetPath: resolve(outputDir, fileName), params, context, lockEntry });

        // An unchanged source keeps its lock entry even when this machine wrote other bytes (an output that is
        // not committed), so the lock changes only together with a source or a setting.
        const lockedEntry = lockEntry?.source === hash ? lockEntry : { source: hash, output: outputHash };

        return { key, fileName, reused, cache: { hash, entry }, lock: { to: params.to, fileName, entry: lockedEntry } };
      }),
    );

    if (params.manifest) {
      const manifest: Record<string, ManifestEntry> = {};

      for (const { key, fileName, cache } of results) {
        manifest[key] = {
          src: `${params.manifest.srcPrefix}${fileName}`,
          ...(cache.entry.lqip ? { lqip: cache.entry.lqip } : {}),
          width: cache.entry.width,
          height: cache.entry.height,
        };
      }

      writeManifest({ sourceDir, manifestConfig: params.manifest, manifest });
    }

    const reused = results.filter((result) => result.reused).length;

    console.info(`  avif — ${images.length} images to ${params.to}${reused ? ` (${reused} from the cache)` : ''}`);

    return results.map(({ reused, cache, lock }) => ({ reused, cache, lock }));
  },
});
