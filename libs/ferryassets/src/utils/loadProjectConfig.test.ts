import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, relative } from 'path';
import { expect, test } from 'vitest';
import { loadProjectConfig } from './loadProjectConfig.js';

// The temporary root has no node_modules, so a config there imports zod by its absolute path.
const zodPath = JSON.stringify(require.resolve('zod'));

test('Should return no outputs without a project config', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));

  expect(await loadProjectConfig({ rootDir })).toEqual({ outputs: [] });
});

test('Should load the outputs of a TypeScript project config', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));

  writeFileSync(
    join(rootDir, 'ferryassets.config.ts'),
    `import { z } from ${zodPath};

const run = async (): Promise<{ reused: boolean }[]> => [];

export default { outputs: [{ schema: z.strictObject({ type: z.literal('stamp') }), run }] };
`,
  );

  const { outputs } = await loadProjectConfig({ rootDir });

  expect(outputs.map((output) => output.schema.shape.type.value)).toEqual(['stamp']);
});

test('Should load the config again after it changed', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));
  const configPath = join(rootDir, 'ferryassets.config.ts');

  writeFileSync(configPath, `import { z } from ${zodPath};\nexport default { outputs: [{ schema: z.object({ type: z.literal('stamp') }), run: async () => [] }] };\n`);

  await loadProjectConfig({ rootDir });

  writeFileSync(configPath, `import { z } from ${zodPath};\nexport default { outputs: [{ schema: z.object({ type: z.literal('stamp2') }), run: async () => [] }] };\n`);

  const { outputs } = await loadProjectConfig({ rootDir });

  expect(outputs.map((output) => output.schema.shape.type.value)).toEqual(['stamp2']);
});

test('Should load the config of a relative root', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));

  writeFileSync(join(rootDir, 'ferryassets.config.mjs'), 'export default { outputs: [] };\n');

  expect(await loadProjectConfig({ rootDir: relative(process.cwd(), rootDir) })).toEqual({ outputs: [] });
});

test('Should reject an output not made with defineOutput, naming the file', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));

  writeFileSync(join(rootDir, 'ferryassets.config.mjs'), 'export default { outputs: [{ type: "stamp" }] };\n');

  await expect(loadProjectConfig({ rootDir })).rejects.toThrow(/Invalid ferryassets\.config\.mjs:[\s\S]*defineOutput/);
});

test('Should reject an output whose schema is not made with zod 4', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));

  // The shape a zod 3 object schema has: a `type` literal with a `value`, but no `_zod`.
  writeFileSync(join(rootDir, 'ferryassets.config.mjs'), 'export default { outputs: [{ schema: { shape: { type: { value: "stamp" } } }, run: async () => [] }] };\n');

  await expect(loadProjectConfig({ rootDir })).rejects.toThrow(/Invalid ferryassets\.config\.mjs:[\s\S]*zod 4/);
});

test('Should reject a misspelled key of the project config', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));

  writeFileSync(join(rootDir, 'ferryassets.config.mjs'), 'export default { output: [] };\n');

  await expect(loadProjectConfig({ rootDir })).rejects.toThrow(/Invalid ferryassets\.config\.mjs:[\s\S]*output/);
});

test('Should reject a project config without a default export', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));

  writeFileSync(join(rootDir, 'ferryassets.config.mjs'), 'export const outputs = [];\n');

  await expect(loadProjectConfig({ rootDir })).rejects.toThrow('Invalid ferryassets.config.mjs: no default export');
});
