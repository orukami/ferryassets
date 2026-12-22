import { defineOutput } from 'ferryassets/core';
import { copyOutputSchema } from './schemas/copyOutputSchema.js';
import { copyFiles } from './utils/copyFiles.js';
import { copyFolder } from './utils/copyFolder.js';

// Copies files of the source directory without touching them — logos, icons, licenses, videos: either the
// listed files to their own targets (`files`), or every matching file into one folder (`to`).
export const copyOutput = defineOutput({
  schema: copyOutputSchema,
  run: async ({ sourceDir, params, context }) => {
    if (params.to !== undefined) {
      return copyFolder({ sourceDir, rootDir: context.rootDir, to: params.to, include: params.include, exclude: params.exclude });
    }

    // The schema makes a config set `files` whenever it does not set `to`.
    return copyFiles({ sourceDir, rootDir: context.rootDir, files: params.files ?? {} });
  },
});
