import { readdirSync } from 'fs';
import { join } from 'path';
import { constants } from '../constants.js';

export type FindConfigsArgs = {
  directory: string;
};

// Recursively finds every config under a directory, skipping build output and dependency directories.
export const findConfigs = ({ directory }: FindConfigsArgs): string[] => {
  const configs: string[] = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!constants.IGNORED_DIRS.has(entry.name)) {
        configs.push(...findConfigs({ directory: join(directory, entry.name) }));
      }
    } else if (entry.name === constants.CONFIG_NAME) {
      configs.push(join(directory, entry.name));
    }
  }

  return configs;
};
