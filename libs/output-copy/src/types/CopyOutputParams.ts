import { z } from 'zod';
import { copyOutputSchema } from '../schemas/copyOutputSchema.js';

export type CopyOutputParams = z.infer<typeof copyOutputSchema>;
