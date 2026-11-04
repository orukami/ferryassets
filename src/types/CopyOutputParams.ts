import { z } from 'zod';
import { copyOutputSchema } from '../schemas/copyOutputSchema';

export type CopyOutputParams = z.infer<typeof copyOutputSchema>;
