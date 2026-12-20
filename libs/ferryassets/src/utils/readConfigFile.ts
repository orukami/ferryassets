import { readFileSync } from 'fs';
import { relative } from 'path';

export type ReadConfigFileArgs = {
  configPath: string;
  rootDir: string;
};

// The content of one `ferryassets.json`, still unchecked. A file that is not JSON fails with its path, so a
// run over many configs says which one is broken.
export const readConfigFile = ({ configPath, rootDir }: ReadConfigFileArgs) => {
  try {
    const content: unknown = JSON.parse(readFileSync(configPath, 'utf8'));

    return content;
  } catch (error) {
    // No `cause`: the message says all there is, and the CLI prints the stack of a cause.
    throw new Error(`Invalid ${relative(rootDir, configPath)}: ${error instanceof Error ? error.message : String(error)}`);
  }
};
