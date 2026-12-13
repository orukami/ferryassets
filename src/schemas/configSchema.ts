import { z } from 'zod';
import { androidResOutputSchema } from './androidResOutputSchema';
import { avifOutputSchema } from './avifOutputSchema';
import { copyOutputSchema } from './copyOutputSchema';
import { iosBundleOutputSchema } from './iosBundleOutputSchema';
import { iosCatalogOutputSchema } from './iosCatalogOutputSchema';

// One `ferryassets.json` per source directory. Its outputs run in the order they are written, and every
// relative path in them is resolved from the config's own directory unless the output says otherwise.
export const configSchema = z.object({
  $schema: z.string().optional(),
  outputs: z.array(z.discriminatedUnion('type', [androidResOutputSchema, avifOutputSchema, copyOutputSchema, iosBundleOutputSchema, iosCatalogOutputSchema])).min(1),
});
