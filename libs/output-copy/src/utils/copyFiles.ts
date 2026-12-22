import { copyFileSync, existsSync } from 'fs';
import { dirname, isAbsolute, resolve } from 'path';
import { isInsideRoot } from './isInsideRoot.js';
import { missingTargetDirectoryError } from './missingTargetDirectoryError.js';
import type { CopyOutputParams } from '../types/CopyOutputParams.js';
import type { OutputResult } from 'ferryassets/core';

export type CopyFilesArgs = {
  sourceDir: string;
  rootDir: string;
  files: NonNullable<CopyOutputParams['files']>;
};

// The `files` form: each listed file to each of its targets. A target outside the repository whose directory does
// not exist (another repository missing on this machine) is skipped with a warning; one inside it, or a missing
// source, fails the run.
export const copyFiles = ({ sourceDir, rootDir, files }: CopyFilesArgs) => {
  const results: OutputResult[] = [];
  let skipped = 0;

  for (const [fileName, { to }] of Object.entries(files)) {
    const sourcePath = resolve(sourceDir, fileName);

    if (!existsSync(sourcePath)) {
      throw new Error(`copy — source not found: ${sourcePath}`);
    }

    for (const target of to) {
      const targetPath = isAbsolute(target) ? target : resolve(rootDir, target);

      if (!existsSync(dirname(targetPath))) {
        if (isInsideRoot({ rootDir, path: targetPath })) {
          throw missingTargetDirectoryError({ rootDir, targetPath });
        }

        console.warn(`  copy — skipped ${fileName}, target directory not found: ${target}`);
        skipped++;
        continue;
      }

      copyFileSync(sourcePath, targetPath);
      results.push({ reused: false });
    }
  }

  console.info(`  copy — ${results.length} files copied${skipped ? `, ${skipped} skipped` : ''}`);

  return results;
};
