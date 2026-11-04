import { z } from 'zod';
import { iosBundleOutputSchema } from '../schemas/iosBundleOutputSchema';

export type IosBundleOutputParams = z.infer<typeof iosBundleOutputSchema>;
