import { z } from 'zod';
import { cacheEntrySchema } from '../schemas/cacheEntrySchema.js';

export type CacheEntry = z.infer<typeof cacheEntrySchema>;
