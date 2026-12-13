import { z } from 'zod';
import { androidResOutputSchema } from '../schemas/androidResOutputSchema';

export type AndroidResOutputParams = z.infer<typeof androidResOutputSchema>;
