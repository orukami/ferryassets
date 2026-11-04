import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { constants } from '../constants';
import { lockSchema } from '../schemas/lockSchema';
import { Lock } from '../types/Lock';

export type ReadLockArgs = {
  sourceDir: string;
};

// Loads the lock of a source directory, or an empty one when it is missing, unreadable or no longer matches
// the schema. Never throws — without a lock the outputs are only checked against the cache.
export const readLock = ({ sourceDir }: ReadLockArgs): Lock => {
  const path = join(sourceDir, constants.LOCK_NAME);

  if (!existsSync(path)) {
    return { version: constants.LOCK_VERSION, outputs: {} };
  }

  try {
    const parsed = lockSchema.safeParse(JSON.parse(readFileSync(path, 'utf8')));

    return parsed.success ? parsed.data : { version: constants.LOCK_VERSION, outputs: {} };
  } catch {
    return { version: constants.LOCK_VERSION, outputs: {} };
  }
};
