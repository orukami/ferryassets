import { z } from 'zod';
import { lockSchema } from '../schemas/lockSchema.js';

export type Lock = z.infer<typeof lockSchema>;
