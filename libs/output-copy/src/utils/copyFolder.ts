import { hashFile, listFolderFiles, readLock, resolveInsideRoot } from 'ferryassets/core';
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'fs';
import { dirname, resolve } from 'path';
import { constants } from '../constants.js';
import { isInsideRoot } from './isInsideRoot.js';
import { missingTargetDirectoryError } from './missingTargetDirectoryError.js';
import type { OutputResult } from 'ferryassets/core';

export type CopyFolderArgs = {
  sourceDir: string;
  rootDir: string;
  to: string;
  include?: string[];
  exclude?: string[];
};

// The `to` form: every matching file directly in the config directory into one folder. Each copied file is
// recorded in the lock under `to`, so when its source is deleted the next run removes the copy as well, and
// a manifest listing the folder after it drops the entry. Only files this output wrote are ever removed.
export const copyFolder = ({ sourceDir, rootDir, to, include, exclude }: CopyFolderArgs) => {
  // Resolved like the targets of the outputs that empty theirs, because this one deletes from it.
  const targetDir = resolveInsideRoot({ outputType: 'copy', rootDir, path: to });
  const recorded = readLock({ sourceDir }).outputs[to] ?? {};

  if (!existsSync(dirname(targetDir))) {
    if (isInsideRoot({ rootDir, path: targetDir })) {
      throw missingTargetDirectoryError({ rootDir, targetPath: targetDir });
    }

    console.warn(`  copy — skipped, target directory not found: ${to}`);

    // What the lock records is kept, so a machine without the other repository does not rewrite the lock.
    return Object.entries(recorded).map(([fileName, entry]): OutputResult => ({ reused: true, lock: { to, fileName, entry } }));
  }

  mkdirSync(targetDir, { recursive: true });

  const fileNames = listFolderFiles({ folderPath: sourceDir, include, exclude, skip: constants.FERRYASSETS_FILES });
  const results: OutputResult[] = [];

  for (const fileName of fileNames) {
    const hash = hashFile({ path: resolve(sourceDir, fileName) });
    const targetPath = resolve(targetDir, fileName);

    // An unchanged copy is not rewritten, so dev servers watching the folder do not reload for nothing.
    if (!existsSync(targetPath) || hashFile({ path: targetPath }) !== hash) {
      copyFileSync(resolve(sourceDir, fileName), targetPath);
    }

    results.push({ reused: false, lock: { to, fileName, entry: { source: hash, output: hash } } });
  }

  let removed = 0;

  for (const [fileName, entry] of Object.entries(recorded)) {
    const targetPath = resolve(targetDir, fileName);

    // Only a source that is gone removes its copy. A file left out by `include` or `exclude` stays, and so
    // does one another output records under the same `to`: a copy records equal hashes, an encoded file never
    // does, and another copy output's source still exists.
    if (existsSync(resolve(sourceDir, fileName)) || entry.source !== entry.output || !existsSync(targetPath)) {
      continue;
    }

    if (hashFile({ path: targetPath }) !== entry.output) {
      console.warn(`  copy — kept ${fileName} in ${to}: its source is gone, but the copy was changed since`);
      continue;
    }

    rmSync(targetPath);
    removed++;
  }

  console.info(`  copy — ${results.length} files to ${to}${removed ? `, ${removed} removed` : ''}`);

  return results;
};
