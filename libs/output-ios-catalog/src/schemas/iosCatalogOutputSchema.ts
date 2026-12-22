import { z } from 'zod';

export const iosCatalogOutputSchema = z.strictObject({
  type: z.literal('ios-catalog'),
  to: z.string().endsWith('.xcassets').describe('Asset catalog relative to the repository root (or absolute). Emptied on every run.'),
  width: z.number().int().positive().optional().describe('Target width of the PNG. Omit to copy the source at its size.'),
  prefix: z.string().describe('Prepended to every image name, because an asset catalog is one flat namespace per app.'),
  manifest: z
    .strictObject({
      path: z.string().endsWith('.swift').describe('Swift file to write, relative to the repository root (or absolute), inside the app target.'),
      enumName: z
        .string()
        .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, 'enumName must be a Swift type name')
        .describe('Name of the generated enum, one case per image.'),
    })
    .optional()
    .describe('A generated Swift enum with one case per image and its `ImageResource`, so a deleted image stops the app from compiling.'),
});
