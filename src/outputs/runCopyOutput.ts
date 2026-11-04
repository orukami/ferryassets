import { copyFileSync, existsSync } from 'fs';
import { dirname, resolve } from 'path';
import { CopyOutputParams } from '../types/CopyOutputParams';
import { FerryContext } from '../types/FerryContext';

export type RunCopyOutputArgs = {
  sourceDir: string;
  params: CopyOutputParams;
  context: FerryContext;
};

// Copies the listed files of the source directory to every one of their targets without touching them —
// logos, icons, licenses, videos. A target whose directory does not exist (another repository missing on
// this machine) is skipped with a warning; a missing source fails the run.
export const runCopyOutput = async ({ sourceDir, params, context }: RunCopyOutputArgs) => {
  let copied = 0;
  let skipped = 0;

  for (const [fileName, { to }] of Object.entries(params.files)) {
    const sourcePath = resolve(sourceDir, fileName);

    if (!existsSync(sourcePath)) {
      throw new Error(`copy — source not found: ${sourcePath}`);
    }

    for (const target of to) {
      const targetPath = target.startsWith('/') ? target : resolve(context.rootDir, target);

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
};
