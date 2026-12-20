import { defineOutput } from 'ferryassets/core';
import { copyFileSync, existsSync } from 'fs';
import { dirname, isAbsolute, resolve } from 'path';
import { copyOutputSchema } from './schemas/copyOutputSchema.js';

// Copies the listed files of the source directory to every one of their targets without touching them —
// logos, icons, licenses, videos. A target whose directory does not exist (another repository missing on
// this machine) is skipped with a warning; a missing source fails the run.
export const copyOutput = defineOutput({
  schema: copyOutputSchema,
  run: async ({ sourceDir, params, context }) => {
    let copied = 0;
    let skipped = 0;

    for (const [fileName, { to }] of Object.entries(params.files)) {
      const sourcePath = resolve(sourceDir, fileName);

      if (!existsSync(sourcePath)) {
        throw new Error(`copy — source not found: ${sourcePath}`);
      }

      for (const target of to) {
        const targetPath = isAbsolute(target) ? target : resolve(context.rootDir, target);

        if (!existsSync(dirname(targetPath))) {
          console.warn(`  copy — skipped ${fileName}, target directory not found: ${target}`);
          skipped++;
          continue;
        }

        copyFileSync(sourcePath, targetPath);
        copied++;
      }
    }

    console.info(`  copy — ${copied} files copied${skipped ? `, ${skipped} skipped` : ''}`);

    return Array.from({ length: copied }, () => ({ reused: false }));
  },
});
