import { z } from 'zod';
import { lockEntrySchema } from '../schemas/lockEntrySchema.js';

export type LockEntry = z.infer<typeof lockEntrySchema>;
