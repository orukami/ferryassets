import { z } from 'zod';
import { androidResOutputSchema } from '../schemas/androidResOutputSchema.js';

export type AndroidResOutputParams = z.infer<typeof androidResOutputSchema>;
