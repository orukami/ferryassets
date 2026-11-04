import { copyFileSync, mkdirSync } from 'fs';
import { parse, resolve } from 'path';
import { constants } from '../constants';
import { AvifOutputParams } from '../types/AvifOutputParams';
import { FerryContext } from '../types/FerryContext';
import { ManifestEntry } from '../types/ManifestEntry';
import { encodeImage } from '../utils/encodeImage';
import { listSourceFiles } from '../utils/listSourceFiles';
import { writeManifest } from '../utils/writeManifest';

export type RunAvifOutputArgs = {
  sourceDir: string;
  params: AvifOutputParams;
  context: FerryContext;
};

// Encodes every image of the source directory into an AVIF for the web, optionally resized, with an
// optional generated TypeScript manifest. Every file goes through the cache and is copied out of it, so a
// restored cache alone fills a fresh checkout.
export const runAvifOutput = async ({ sourceDir, params, context }: RunAvifOutputArgs) => {
  const outputDir = resolve(sourceDir, params.to);
  mkdirSync(outputDir, { recursive: true });

  const sources = listSourceFiles({ outputType: 'avif', sourceDir, extensions: constants.IMAGE_EXTENSIONS, files: params.files });

  // sharp runs on libvips' threadpool, so all images of an output are encoded concurrently.
  const results = await Promise.all(
    sources.map(async (source) => {
      const { name } = parse(source);
      const key = params.stripNumberPrefix ? name.replace(/^(\d{4}-\d{2}-\d{2}|\d+)-/, '') : name;
      const fileName = `${key}.avif`;
      const { hash, cacheFilePath, entry, reused } = await encodeImage({ sourcePath: resolve(sourceDir, source), params, context });

      copyFileSync(cacheFilePath, resolve(outputDir, fileName));

      return { key, fileName, reused, cache: { hash, entry } };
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

  return results.map(({ reused, cache }) => ({ reused, cache }));
};
