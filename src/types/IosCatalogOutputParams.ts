import { z } from 'zod';
import { iosCatalogOutputSchema } from '../schemas/iosCatalogOutputSchema';

export type IosCatalogOutputParams = z.infer<typeof iosCatalogOutputSchema>;
