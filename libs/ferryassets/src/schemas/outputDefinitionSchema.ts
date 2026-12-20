import { z } from 'zod';
import type { OutputDefinition } from 'ferryassets/core';

// An output type passed to a run (from `ferryassets.config.ts` or `ferryAssets({ outputs })`). Its schema may
// come from another copy of zod than the one the run uses, so it is recognised by its shape, not by
// `instanceof`. The shape is what the run's discriminated union needs: a zod 4 object whose `type` is one
// string literal. A zod 3 schema or a `type` with several values would otherwise break every config.
export const outputDefinitionSchema = z.custom<OutputDefinition>(
  (value) =>
    z
      .object({
        schema: z.object({
          _zod: z.object({ version: z.object({ major: z.literal(4) }) }),
          shape: z.object({ type: z.object({ _zod: z.object({ def: z.object({ type: z.literal('literal'), values: z.tuple([z.string()]) }) }) }) }),
        }),
        run: z.custom<OutputDefinition['run']>((run) => typeof run === 'function'),
      })
      .safeParse(value).success,
  'Every output must be made with defineOutput() from ferryassets/core: a zod 4 object schema whose `type` is one string literal, and a `run` function',
);
