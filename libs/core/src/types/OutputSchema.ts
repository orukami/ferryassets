import { z } from 'zod';

// The schema of one output type: an object whose `type` literal is the name a `ferryassets.json` uses, so
// the schemas of all output types form one discriminated union.
export type OutputSchema = z.ZodObject<{ type: z.ZodLiteral<string> }>;
