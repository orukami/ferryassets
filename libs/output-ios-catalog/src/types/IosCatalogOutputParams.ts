import { z } from 'zod';
import { iosCatalogOutputSchema } from '../schemas/iosCatalogOutputSchema.js';

export type IosCatalogOutputParams = z.infer<typeof iosCatalogOutputSchema>;
