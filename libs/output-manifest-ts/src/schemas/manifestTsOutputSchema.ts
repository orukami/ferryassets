import { z } from 'zod';

export const manifestTsOutputSchema = z.strictObject({
  type: z.literal('manifest-ts'),
  folder: z.string().describe('Folder to list: relative to the repository root, or absolute. Only the files directly in it are listed.'),
  path: z.string().describe('TypeScript file to write, relative to the config file.'),
  exportName: z.string().describe('Name of the exported constant that holds the entries.'),
  typeName: z.string().describe('Name of the exported type of one entry.'),
  srcPrefix: z.string().describe('Prepended to every file name to form its `src`, e.g. `/icons/`.'),
  include: z.array(z.string()).nonempty().optional().describe('Glob patterns of the file names to list, e.g. `*.svg` or `logo.png`. Omit to list every file except dotfiles.'),
  exclude: z.array(z.string()).nonempty().optional().describe('Glob patterns of file names to leave out, also when `include` lets them in.'),
  size: z.boolean().default(true).describe('Add `width` and `height` to every image, read from the file (an SVG from its `width` and `height` or its `viewBox`).'),
});
