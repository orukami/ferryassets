import { z } from 'zod';
import type { OutputSchema } from 'ferryassets/core';

export type CreateConfigSchemaArgs<Schemas extends readonly [OutputSchema, ...OutputSchema[]]> = {
  schemas: Schemas;
};

// The schema of one `ferryassets.json` for a set of output types: its outputs run in the order they are
// written, and each one is checked against the schema of its `type`. Strict like the output schemas, so a
// misspelled key fails the run and `schema.json` flags it in the editor.
export const createConfigSchema = <Schemas extends readonly [OutputSchema, ...OutputSchema[]]>({ schemas }: CreateConfigSchemaArgs<Schemas>) => {
  return z.strictObject({
    $schema: z.string().optional(),
    outputs: z.array(z.discriminatedUnion('type', schemas)).min(1),
  });
};
