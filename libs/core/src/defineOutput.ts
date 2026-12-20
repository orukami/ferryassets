import type { OutputDefinition } from './types/OutputDefinition.js';
import type { OutputSchema } from './types/OutputSchema.js';

// Declares an output type. It only returns the definition, typed so that `run` gets the parsed settings of
// the schema; the built-in outputs are written with it too.
export const defineOutput = <Schema extends OutputSchema>(definition: OutputDefinition<Schema>) => {
  return definition;
};
