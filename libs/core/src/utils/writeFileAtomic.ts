import { randomUUID } from 'crypto';
import { mkdirSync, renameSync, writeFileSync } from 'fs';
import { dirname } from 'path';

export type WriteFileAtomicArgs = {
  path: string;
  // `Uint8Array` rather than `Buffer` (which is one), so the published types need no Node types.
  data: string | Uint8Array;
};

// Writes next to the target and renames over it, so a run in another checkout that reads the shared cache at
// the same moment sees either the old file or the new one, never half of it.
export const writeFileAtomic = ({ path, data }: WriteFileAtomicArgs) => {
  mkdirSync(dirname(path), { recursive: true });

  const temporaryPath = `${path}.${randomUUID()}.tmp`;

  writeFileSync(temporaryPath, data);
  renameSync(temporaryPath, path);
};
