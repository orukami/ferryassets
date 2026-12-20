import { z } from 'zod';

export const avifOutputSchema = z.strictObject({
  type: z.literal('avif'),
  to: z.string().describe('Directory the AVIF files are written to, relative to the config file.'),
  width: z.number().int().positive().optional().describe('Target width. Omit width and height to keep the source size; omit height to keep the aspect ratio.'),
  height: z.number().int().positive().optional().describe('Target height. Only together with width.'),
  fit: z.enum(['cover', 'contain']).default('cover').describe('How the image fills width × height.'),
  transparent: z.boolean().default(false).describe('Pad with a transparent background instead of the source one (for cut-out objects).'),
  quality: z.number().int().min(1).max(100).default(80).describe('AVIF quality from 1 to 100.'),
  stripNumberPrefix: z.boolean().default(false).describe('Drop a leading `123-` or `2026-01-31-` from the file name of the output and its manifest key.'),
  files: z.array(z.string()).nonempty().optional().describe('Only these sources, as file names without the extension. Omit to encode every image of the directory.'),
  manifest: z
    .strictObject({
      path: z.string().describe('TypeScript file to write, relative to the config file.'),
      exportName: z.string().describe('Name of the exported constant that holds the entries.'),
      typeName: z.string().describe('Name of the exported type of one entry.'),
      srcPrefix: z.string().describe('Prepended to every file name to form its `src`, e.g. `/images/`.'),
      lqip: z.boolean().default(false).describe('Add an inline blurred WebP placeholder to every entry.'),
    })
    .optional()
    .describe('A generated TypeScript manifest with the src and size of every image.'),
});
