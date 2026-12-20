import { z } from 'zod';
import { outputDefinitionSchema } from './outputDefinitionSchema.js';

// `ferryassets.config.ts` in the root: output types to add to the built-in ones, or to replace one of them
// with the same `type`. Strict, so a misspelled key fails instead of silently running without the outputs.
export const projectConfigSchema = z.strictObject({
  outputs: z.array(outputDefinitionSchema).default([]),
});
