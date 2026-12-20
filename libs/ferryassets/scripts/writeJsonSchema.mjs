// Writes schema.json from the built config schema, so editors complete and check ferryassets.json through its "$schema".
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { z } from 'zod';

const { configSchema } = createRequire(import.meta.url)('../dist/index.js');

writeFileSync(join(import.meta.dirname, '..', 'schema.json'), `${JSON.stringify(z.toJSONSchema(configSchema, { io: 'input' }), null, 2)}\n`);
