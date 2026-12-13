import { existsSync, mkdirSync, readdirSync, rmSync } from 'fs';
import { dirname, parse, resolve } from 'path';
import sharp from 'sharp';
import { constants } from '../constants';
import { AndroidResOutputParams } from '../types/AndroidResOutputParams';
import { FerryContext } from '../types/FerryContext';
import { listSourceFiles } from '../utils/listSourceFiles';
import { resolveInsideRoot } from '../utils/resolveInsideRoot';
import { stripNumberPrefix } from '../utils/stripNumberPrefix';
import { toSnakeCase } from '../utils/toSnakeCase';

export type RunAndroidResOutputArgs = {
  sourceDir: string;
  params: AndroidResOutputParams;
  context: FerryContext;
};

// Places every image of the source directory flat into a `drawable-*` or `raw` folder of an Android app.
// Android allows only `[a-z0-9_]` in a resource name, so `{prefix}-{name}` becomes snake_case. Several
// configs write into one folder, so this output owns only the files that start with its own `{prefix}_`:
// those are deleted and rewritten, everything else (other outputs, the folder's `.gitignore`) stays.
export const runAndroidResOutput = async ({ sourceDir, params, context }: RunAndroidResOutputArgs) => {
  const outputDir = resolveInsideRoot({ outputType: 'android-res', rootDir: context.rootDir, path: params.to });

  // When the `res` folder is missing, so is the app it belongs to (another repository that is not checked
  // out here), and the output is skipped.
  if (!existsSync(dirname(outputDir))) {
    console.warn(`  android-res — skipped, directory not found: ${dirname(outputDir)}`);

    return [];
  }

  const prefix = params.prefix.replace(/-+$/, '');
  const ownedPrefix = `${toSnakeCase({ value: prefix })}_`;
  const sources = listSourceFiles({ outputType: 'android-res', sourceDir, extensions: constants.IMAGE_EXTENSIONS, files: params.files });
  const namesBySource = new Map<string, string>();
  const sourcesByName = new Map<string, string>();

  // Checked before anything is deleted, so a collision leaves the folder as it was.
  for (const source of sources) {
    const { name } = parse(source);
    const resourceName = toSnakeCase({ value: `${prefix}-${params.stripNumberPrefix ? stripNumberPrefix({ name }) : name}` });
    const other = sourcesByName.get(resourceName);

    if (other) {
      throw new Error(`android-res — ${other} and ${source} both become ${resourceName}.${params.format}`);
    }

    sourcesByName.set(resourceName, source);
    namesBySource.set(source, resourceName);
  }

  mkdirSync(outputDir, { recursive: true });

  for (const file of readdirSync(outputDir)) {
    if (file.startsWith(ownedPrefix)) {
      rmSync(resolve(outputDir, file), { recursive: true, force: true });
    }
  }

  await Promise.all(
    sources.map(async (source) => {
      const image = sharp(resolve(sourceDir, source)).resize({ width: params.width, withoutEnlargement: true });
      const outputPath = resolve(outputDir, `${namesBySource.get(source)}.${params.format}`);

      if (params.format === 'png') {
        await image.png().toFile(outputPath);
      } else {
        await image.webp({ quality: params.quality, lossless: params.quality === 100 }).toFile(outputPath);
      }
    }),
  );

  console.info(`  android-res — ${sources.length} images to ${params.to}`);

  return sources.map(() => ({ reused: false }));
};
