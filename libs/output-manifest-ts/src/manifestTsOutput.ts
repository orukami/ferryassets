import { defineOutput } from 'ferryassets/core';
import { existsSync, statSync } from 'fs';
import { dirname, isAbsolute, parse, resolve } from 'path';
import { manifestTsOutputSchema } from './schemas/manifestTsOutputSchema.js';
import type { ManifestEntry } from './types/ManifestEntry.js';
import { listFolderFiles } from './utils/listFolderFiles.js';
import { readImageSize } from './utils/readImageSize.js';
import { writeManifest } from './utils/writeManifest.js';

// Lists the files of a folder in a generated TypeScript module: `src` for each, and the size of images. The
// folder is read as it is when the output runs, so list it after the outputs that fill it (outputs of one
// config run in order). A file that is gone leaves the manifest on the next run, so code that still uses it
// no longer type-checks. Nothing but the manifest is written.
export const manifestTsOutput = defineOutput({
  schema: manifestTsOutputSchema,
  run: async ({ sourceDir, params, context }) => {
    const folderPath = isAbsolute(params.folder) ? params.folder : resolve(context.rootDir, params.folder);
    const manifestPath = resolve(sourceDir, params.path);

    if (!existsSync(folderPath) || !statSync(folderPath).isDirectory()) {
      throw new Error(`manifest-ts — folder not found: ${folderPath}`);
    }

    // A manifest written into the folder it lists must not list itself.
    const skip = dirname(manifestPath) === resolve(folderPath) ? [parse(manifestPath).base] : [];
    const fileNames = listFolderFiles({ folderPath, include: params.include, exclude: params.exclude, skip });
    const manifest: Record<string, ManifestEntry> = {};
    const fileNamesByKey = new Map<string, string>();

    for (const fileName of fileNames) {
      const { name } = parse(fileName);
      const sameKey = fileNamesByKey.get(name);

      if (sameKey) {
        throw new Error(`manifest-ts — ${sameKey} and ${fileName} in ${folderPath} would both get the key "${name}"; leave one out with \`exclude\``);
      }

      fileNamesByKey.set(name, fileName);
      manifest[name] = { src: `${params.srcPrefix}${fileName}`, ...(params.size ? await readImageSize({ path: resolve(folderPath, fileName) }) : {}) };
    }

    writeManifest({
      manifestPath,
      exportName: params.exportName,
      typeName: params.typeName,
      typeFields: params.size ? ['src: string', 'width?: number', 'height?: number'] : ['src: string'],
      manifest,
    });

    console.info(`  manifest-ts — ${fileNames.length} files listed in ${params.exportName}`);

    return [{ reused: false }];
  },
});
