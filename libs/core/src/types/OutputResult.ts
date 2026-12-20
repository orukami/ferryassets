import { z } from 'zod';
import { outputResultSchema } from '../schemas/outputResultSchema.js';

export type OutputResult = z.infer<typeof outputResultSchema>;
