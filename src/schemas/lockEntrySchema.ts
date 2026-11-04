import { z } from 'zod';

// One output file as the lock knows it: the hash of what it was encoded from (source bytes plus settings,
// the cache key) and the SHA-1 of the bytes that were written. Encoders are not byte-for-byte reproducible
// across CPUs and thread counts, so the output hash is what proves a file on disk is the recorded one.
export const lockEntrySchema = z.object({
  source: z.string(),
  output: z.string(),
});
