import { basename, dirname } from 'path';
import { z } from 'zod';

export const iosBundleOutputSchema = z.strictObject({
  type: z.literal('ios-bundle'),
  // The folder is emptied before every run, so it has to sit directly in a `Resources` folder: a mistyped
  // path must never reach the app target or the whole app.
  to: z
    .string()
    .refine((path) => basename(dirname(path)) === 'Resources', 'to must sit directly in a Resources folder')
    .describe('Folder inside the app target, relative to the repository root (or absolute), directly in a Resources folder. Emptied on every run.'),
  width: z.number().int().positive().optional().describe('Target width of the PNG. Omit to copy the source at its size.'),
  prefix: z.string().describe('Prepended to every file name, because the app bundle flattens every folder into one namespace.'),
});
