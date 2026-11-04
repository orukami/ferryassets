import { readdirSync } from 'fs';
import { extname, parse, resolve } from 'path';

export type ListSourceFilesArgs = {
  outputType: string;
  sourceDir: string;
  extensions: string[];
  files?: string[];
};

// The files of a source directory an output works on, sorted. `files` narrows them down by name without
// the extension, and a name that matches nothing fails the run rather than silently writing less.
export const listSourceFiles = ({ outputType, sourceDir, extensions, files }: ListSourceFilesArgs) => {
  const sources = readdirSync(sourceDir)
    .filter((file) => extensions.includes(extname(file).toLowerCase()) && (!files || files.includes(parse(file).name)))
    .sort();

  for (const file of files ?? []) {
    if (!sources.some((source) => parse(source).name === file)) {
      throw new Error(`${outputType} — source not found: ${resolve(sourceDir, file)}`);
    }
  }

  return sources;
};
