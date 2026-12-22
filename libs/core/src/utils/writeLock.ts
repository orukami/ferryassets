import { existsSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { constants } from '../constants.js';
import type { Lock } from '../types/Lock.js';
import type { OutputResult } from '../types/OutputResult.js';

export type WriteLockArgs = {
  sourceDir: string;
  results: OutputResult[];
};

// Writes the lock of a source directory from what this run placed, so a removed source or output drops out.
// Keys are sorted and the file is only touched when its content changes, which keeps it quiet in git. A
// config without encoded outputs or folder copies has no lock.
export const writeLock = ({ sourceDir, results }: WriteLockArgs) => {
  const path = join(sourceDir, constants.LOCK_NAME);
  const outputs: Lock['outputs'] = {};

  for (const { lock } of results) {
    if (lock) {
      outputs[lock.to] = { ...outputs[lock.to], [lock.fileName]: lock.entry };
    }
  }

  if (!Object.keys(outputs).length) {
    rmSync(path, { force: true });

    return;
  }

  const sorted: Lock['outputs'] = {};

  for (const to of Object.keys(outputs).sort()) {
    sorted[to] = {};

    for (const fileName of Object.keys(outputs[to]).sort()) {
      sorted[to][fileName] = outputs[to][fileName];
    }
  }

  const content = `${JSON.stringify({ version: constants.LOCK_VERSION, outputs: sorted } satisfies Lock, null, 2)}\n`;

  if (!existsSync(path) || readFileSync(path, 'utf8') !== content) {
    writeFileSync(path, content);
  }
};
