import { createHash } from 'crypto';
import { readFileSync } from 'fs';

export type HashFileArgs = {
  path: string;
};

export const hashFile = ({ path }: HashFileArgs) => {
  return createHash('sha1').update(readFileSync(path)).digest('hex');
};
