import { z } from 'zod';

// What the cache keeps about one encoded file next to the file itself: enough to write a manifest entry
// without decoding the file again.
export const cacheEntrySchema = z.object({
  width: z.number(),
  height: z.number(),
  lqip: z.string().optional(),
  lastUsedAt: z.string(),
});
