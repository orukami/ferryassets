import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { dirname, parse, resolve } from 'path';
import sharp from 'sharp';
import { FerryContext } from '../types/FerryContext';
import { IosCatalogOutputParams } from '../types/IosCatalogOutputParams';
import { listSourceFiles } from '../utils/listSourceFiles';
import { resolveInsideRoot } from '../utils/resolveInsideRoot';

export type RunIosCatalogOutputArgs = {
  sourceDir: string;
  params: IosCatalogOutputParams;
  context: FerryContext;
};

// Places every PNG of the source directory into an Xcode asset catalog. Each PNG becomes
// `{prefix}-{name}.imageset/{prefix}-{name}.png`, so a new image needs nothing on the Xcode side: Swift
// reads it by that name.
export const runIosCatalogOutput = async ({ sourceDir, params, context }: RunIosCatalogOutputArgs) => {
  const catalogDir = resolveInsideRoot({ outputType: 'ios-catalog', rootDir: context.rootDir, path: params.to });

  // When the directory the catalog lives in is missing, so is the app it belongs to (another repository
  // that is not checked out here), and the output is skipped.
  if (!existsSync(dirname(catalogDir))) {
    console.warn(`  ios-catalog — skipped, directory not found: ${dirname(catalogDir)}`);

    return [];
  }

  // Emptied first: the catalog mirrors this source directory and nothing else, so a renamed or deleted
  // source cannot leave an image behind that Swift still compiles against.
  rmSync(catalogDir, { recursive: true, force: true });
  mkdirSync(catalogDir, { recursive: true });
  writeFileSync(resolve(catalogDir, 'Contents.json'), `${JSON.stringify({ info: { author: 'xcode', version: 1 } }, null, 2)}\n`);

  const sources = listSourceFiles({ outputType: 'ios-catalog', sourceDir, extensions: ['.png'] });

  await Promise.all(
    sources.map(async (fileName) => {
      const slug = `${params.prefix.replace(/-+$/, '')}-${parse(fileName).name}`;
      const imagesetDir = resolve(catalogDir, `${slug}.imageset`);
      mkdirSync(imagesetDir, { recursive: true });

      if (params.width) {
        await sharp(resolve(sourceDir, fileName))
          .resize({ width: params.width })
          .png()
          .toFile(resolve(imagesetDir, `${slug}.png`));
      } else {
        copyFileSync(resolve(sourceDir, fileName), resolve(imagesetDir, `${slug}.png`));
      }

      writeFileSync(
        resolve(imagesetDir, 'Contents.json'),
        `${JSON.stringify(
          {
            images: [{ filename: `${slug}.png`, idiom: 'universal' }],
            info: { author: 'xcode', version: 1 },
            properties: { 'template-rendering-intent': 'original' },
          },
          null,
          2,
        )}\n`,
      );
    }),
  );

  console.info(`  ios-catalog — ${sources.length} images to ${params.to}`);

  return sources.map(() => ({ reused: false }));
};
