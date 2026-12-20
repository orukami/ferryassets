import { z } from 'zod';
import { cacheMapSchema } from '../schemas/cacheMapSchema.js';

export type CacheMap = z.infer<typeof cacheMapSchema>;
