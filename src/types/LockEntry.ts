import { z } from 'zod';
import { lockEntrySchema } from '../schemas/lockEntrySchema';

export type LockEntry = z.infer<typeof lockEntrySchema>;
