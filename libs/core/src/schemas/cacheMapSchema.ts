import { z } from 'zod';
import { cacheEntrySchema } from './cacheEntrySchema.js';

// The map is keyed by the hash of what was encoded (source bytes plus every setting), never by the output
// path, so checkouts on different branches can share one cache: each finds its own version of a file under
// its own hash. Validated on read like any other file from disk — an older or half-written map is discarded
// and costs a full re-encode at worst.
export const cacheMapSchema = z.object({
  version: z.literal(1),
  entries: z.record(z.string(), cacheEntrySchema),
});
