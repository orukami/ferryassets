import { z } from 'zod';
import { lockEntrySchema } from './lockEntrySchema.js';

// `ferryassets.lock.json`: per output (keyed by its `to` as written in the config) and per output file name,
// what the file was made from and which bytes it holds. Validated on read like any other file from disk — an
// unreadable lock is treated as empty and costs one run that may rewrite the outputs.
export const lockSchema = z.object({
  version: z.literal(1),
  outputs: z.record(z.string(), z.record(z.string(), lockEntrySchema)),
});
