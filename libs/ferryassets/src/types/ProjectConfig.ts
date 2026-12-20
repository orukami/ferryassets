import { z } from 'zod';
import { projectConfigSchema } from '../schemas/projectConfigSchema.js';

export type ProjectConfig = z.input<typeof projectConfigSchema>;
