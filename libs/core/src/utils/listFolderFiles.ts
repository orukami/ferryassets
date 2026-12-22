import { readdirSync } from 'fs';
import picomatch from 'picomatch';

export type ListFolderFilesArgs = {
  folderPath: string;
  include?: string[];
  exclude?: string[];
  // Files that are never listed, such as the manifest itself when it is written into the folder.
  skip: string[];
};

// The files directly in a folder that `include` lets in and `exclude` does not, sorted. Without `include`
// every file but dotfiles; `exclude` wins when both match.
export const listFolderFiles = ({ folderPath, include, exclude, skip }: ListFolderFilesArgs) => {
  const isIncluded = picomatch(include ?? ['*']);
  const isExcluded = exclude ? picomatch(exclude) : () => false;

  return readdirSync(folderPath, { withFileTypes: true })
    .filter((entry) => !entry.isDirectory() && !skip.includes(entry.name) && isIncluded(entry.name) && !isExcluded(entry.name))
    .map((entry) => entry.name)
    .sort();
};
