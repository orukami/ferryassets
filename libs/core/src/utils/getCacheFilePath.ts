import { join } from 'path';
import { constants } from '../constants.js';

export type GetCacheFilePathArgs = {
  cacheDir: string;
  hash: string;
};

export const getCacheFilePath = ({ cacheDir, hash }: GetCacheFilePathArgs) => {
  return join(cacheDir, constants.CACHE_FILES_DIR_NAME, hash);
};
