import { z } from 'zod';
import { cacheEntrySchema } from '../schemas/cacheEntrySchema';

export type CacheEntry = z.infer<typeof cacheEntrySchema>;
