import { mkdirSync } from 'fs';
import { parse, resolve } from 'path';
import { constants } from '../constants';
import { AvifOutputParams } from '../types/AvifOutputParams';
import { FerryContext } from '../types/FerryContext';
import { ManifestEntry } from '../types/ManifestEntry';
import { listSourceFiles } from '../utils/listSourceFiles';
import { placeImage } from '../utils/placeImage';
import { readLock } from '../utils/readLock';
import { stripNumberPrefix } from '../utils/stripNumberPrefix';
import { writeManifest } from '../utils/writeManifest';

export type RunAvifOutputArgs = {
  sourceDir: string;
  params: AvifOutputParams;
  context: FerryContext;
};

// Encodes every image of the source directory into an AVIF for the web, optionally resized, with an
// optional generated TypeScript manifest. Every file goes through the cache, so a restored cache alone fills
// a fresh checkout, and is recorded in the lock, so a committed file stays as it is on every machine.
export const runAvifOutput = async ({ sourceDir, params, context }: RunAvifOutputArgs) => {
  const outputDir = resolve(sourceDir, params.to);
  mkdirSync(outputDir, { recursive: true });

  const lock = readLock({ sourceDir }).outputs[params.to] ?? {};
  const sources = listSourceFiles({ outputType: 'avif', sourceDir, extensions: constants.IMAGE_EXTENSIONS, files: params.files });

  // sharp runs on libvips' threadpool, so all images of an output are encoded concurrently.
  const results = await Promise.all(
    sources.map(async (source) => {
      const { name } = parse(source);
      const key = params.stripNumberPrefix ? stripNumberPrefix({ name }) : name;
      const fileName = `${key}.avif`;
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

  console.info(`  avif — ${sources.length} images to ${params.to}${reused ? ` (${reused} from the cache)` : ''}`);

  return results.map(({ reused, cache, lock }) => ({ reused, cache, lock }));
};
