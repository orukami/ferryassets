import { z } from 'zod';
import { cacheEntrySchema } from './cacheEntrySchema.js';
import { lockEntrySchema } from './lockEntrySchema.js';

// What an output reports for one file it wrote. `cache` is set only by outputs that keep their files in the
// cache, `lock` only by those whose files are recorded in `ferryassets.lock.json`; the others still count
// towards the run summary. The run checks every result against this schema before anything goes into the
// shared cache map, so an output of a project cannot break the cache of every other checkout.
export const outputResultSchema = z.strictObject({
  reused: z.boolean(),
  cache: z
    .strictObject({
      // The name of the cached file, so nothing but hex digits: a hash can never point out of the cache.
      hash: z.string().regex(/^[0-9a-f]+$/),
      entry: cacheEntrySchema,
    })
    .optional(),
  lock: z.strictObject({ to: z.string(), fileName: z.string(), entry: lockEntrySchema }).optional(),
});
