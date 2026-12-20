import { basename, dirname } from 'path';
import { z } from 'zod';

export const androidResOutputSchema = z.strictObject({
  type: z.literal('android-res'),
  // Only the files of this output's prefix are deleted, but a mistyped path must still never reach a folder
  // that is not an Android resource folder.
  to: z
    .string()
    .refine((path) => basename(dirname(path)) === 'res' && /^(drawable(-[a-z0-9]+)*|raw)$/.test(basename(path)), 'to must be a drawable-* or raw folder directly in a res folder')
    .describe(
      'Resource folder (`drawable-*` or `raw`) directly in `res`, relative to the repository root (or absolute). Files that start with the snake_case prefix are rewritten on every run, nothing else is touched.',
    ),
  prefix: z
    .string()
    .refine((prefix) => /[a-z0-9]/i.test(prefix), 'prefix must contain a letter or a digit')
    .describe('Prepended to every file name as `<prefix>-<name>`, then everything is converted to snake_case. The output owns the files of its folder that start with `<snake_case prefix>_`.'),
  format: z.enum(['webp', 'png']).default('webp').describe('Output format. AVIF is not offered: aapt2 does not take it as a drawable resource.'),
  quality: z.number().int().min(1).max(100).default(90).describe('Quality of a WebP; 100 is lossless. Ignored for png.'),
  width: z.number().int().positive().optional().describe('Maximum width, keeping the aspect ratio. Omit to keep the source size.'),
  files: z.array(z.string()).nonempty().optional().describe('Only these sources, as file names without the extension. Omit to ferry every image of the directory.'),
  stripNumberPrefix: z.boolean().default(false).describe('Drop a leading `123-` or `2026-01-31-` from the file name before the prefix is added.'),
});
