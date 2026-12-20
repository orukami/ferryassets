import { z } from 'zod';

export const iosCatalogOutputSchema = z.strictObject({
  type: z.literal('ios-catalog'),
  to: z.string().endsWith('.xcassets').describe('Asset catalog relative to the repository root (or absolute). Emptied on every run.'),
  width: z.number().int().positive().optional().describe('Target width of the PNG. Omit to copy the source at its size.'),
  prefix: z.string().describe('Prepended to every image name, because an asset catalog is one flat namespace per app.'),
});
