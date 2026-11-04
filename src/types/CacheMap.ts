import { z } from 'zod';
import { cacheMapSchema } from '../schemas/cacheMapSchema';

export type CacheMap = z.infer<typeof cacheMapSchema>;
