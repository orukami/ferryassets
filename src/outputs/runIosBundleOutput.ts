import { copyFileSync, existsSync, mkdirSync, rmSync } from 'fs';
import { dirname, parse, resolve } from 'path';
import sharp from 'sharp';
import { FerryContext } from '../types/FerryContext';
import { IosBundleOutputParams } from '../types/IosBundleOutputParams';
import { listSourceFiles } from '../utils/listSourceFiles';
import { resolveInsideRoot } from '../utils/resolveInsideRoot';

export type RunIosBundleOutputArgs = {
  sourceDir: string;
  params: IosBundleOutputParams;
  context: FerryContext;
};

// Places every PNG of the source directory into a plain folder of an iOS app target, optionally resized.
// Not an asset catalog on purpose: these images are read through `Bundle.main.url(forResource:)` and handed
// on as a `file://` URL, which a catalog cannot give. The bundle is flat, so `prefix` keeps names unique.
export const runIosBundleOutput = async ({ sourceDir, params, context }: RunIosBundleOutputArgs) => {
  const outputDir = resolveInsideRoot({ outputType: 'ios-bundle', rootDir: context.rootDir, path: params.to });

  // When the directory the folder lives in is missing, so is the app it belongs to (another repository
  // that is not checked out here), and the output is skipped.
  if (!existsSync(dirname(outputDir))) {
    console.warn(`  ios-bundle — skipped, directory not found: ${dirname(outputDir)}`);

    return [];
  }

  // Emptied first: the folder mirrors this source directory and nothing else, so a renamed source cannot
  // leave a stale file in the app bundle.
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  const sources = listSourceFiles({ outputType: 'ios-bundle', sourceDir, extensions: ['.png'] });

  await Promise.all(
    sources.map(async (fileName) => {
      const outputPath = resolve(outputDir, `${params.prefix.replace(/-+$/, '')}-${parse(fileName).name}.png`);

      if (params.width) {
        await sharp(resolve(sourceDir, fileName)).resize({ width: params.width }).png().toFile(outputPath);
      } else {
        copyFileSync(resolve(sourceDir, fileName), outputPath);
      }
    }),
  );

  console.info(`  ios-bundle — ${sources.length} images to ${params.to}`);

  return sources.map(() => ({ reused: false }));
};
