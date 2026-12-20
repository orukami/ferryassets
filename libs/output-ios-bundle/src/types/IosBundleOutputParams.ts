import { z } from 'zod';
import { iosBundleOutputSchema } from '../schemas/iosBundleOutputSchema.js';

export type IosBundleOutputParams = z.infer<typeof iosBundleOutputSchema>;
