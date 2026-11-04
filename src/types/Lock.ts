import { z } from 'zod';
import { lockSchema } from '../schemas/lockSchema';

export type Lock = z.infer<typeof lockSchema>;
