// Writes schema.json from the compiled config schema, so editors complete and check ferryassets.json through its "$schema".
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { configSchema } from '../dist/schemas/configSchema.js';

writeFileSync(join(import.meta.dirname, '..', 'schema.json'), `${JSON.stringify(z.toJSONSchema(configSchema, { io: 'input' }), null, 2)}\n`);
