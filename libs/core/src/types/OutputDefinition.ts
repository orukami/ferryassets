import { z } from 'zod';
import type { OutputResult } from './OutputResult.js';
import type { OutputSchema } from './OutputSchema.js';
import type { RunOutputArgs } from './RunOutputArgs.js';

// One output type: the schema of its settings and what it does with them. `run` returns one `OutputResult`
// per file it wrote.
export type OutputDefinition<Schema extends OutputSchema = OutputSchema> = {
  schema: Schema;
  // A method rather than a function property: methods are checked bivariantly, so a definition for one
  // output type fits into a list of definitions for all of them.
  run(args: RunOutputArgs<z.output<Schema>>): Promise<OutputResult[]>;
};
