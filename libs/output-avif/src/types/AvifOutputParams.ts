import { z } from 'zod';
import { avifOutputSchema } from '../schemas/avifOutputSchema.js';

export type AvifOutputParams = z.infer<typeof avifOutputSchema>;
