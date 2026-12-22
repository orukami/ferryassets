import { z } from 'zod';
import { manifestTsOutputSchema } from '../schemas/manifestTsOutputSchema.js';

export type ManifestTsOutputParams = z.infer<typeof manifestTsOutputSchema>;
