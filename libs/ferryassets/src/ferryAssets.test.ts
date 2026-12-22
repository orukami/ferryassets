import { avifOutput } from '@ferryassets/output-avif';
import { defineOutput } from 'ferryassets/core';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { z } from 'zod';
import { ferryAssets } from './ferryAssets.js';
import type { Config } from './types/Config.js';
import type { Lock } from 'ferryassets/core';

const createRepository = async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));
  const sourceDir = join(rootDir, 'sources');
  mkdirSync(sourceDir);
  mkdirSync(join(rootDir, 'public'));

  await sharp({ create: { width: 64, height: 32, channels: 4, background: { r: 200, g: 120, b: 40, alpha: 1 } } })
    .png()
    .toFile(join(sourceDir, '01-hero.png'));
  writeFileSync(join(sourceDir, 'LICENSE'), 'MIT');

  const config: Config = {
    outputs: [
      { type: 'avif', to: '../public/images', width: 32, stripNumberPrefix: true, manifest: { path: '../generated/images.ts', exportName: 'images', typeName: 'Image', srcPrefix: '/images/' } },
      { type: 'copy', files: { LICENSE: { to: ['public/LICENSE'] } } },
    ],
  };

  writeFileSync(join(sourceDir, 'ferryassets.json'), JSON.stringify(config));

  return { rootDir, cacheDir: join(rootDir, '.cache') };
};

test('Should encode, copy and write the manifest', async () => {
  const { rootDir, cacheDir } = await createRepository();

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 0 });

  expect(await sharp(join(rootDir, 'public/images/hero.avif')).metadata()).toMatchObject({ width: 32, height: 16 });

  expect(readFileSync(join(rootDir, 'public/LICENSE'), 'utf8')).toBe('MIT');

  expect(readFileSync(join(rootDir, 'generated/images.ts'), 'utf8')).toContain('"src": "/images/hero.avif"');
});

test('Should take unchanged images from the cache', async () => {
  const { rootDir, cacheDir } = await createRepository();

  await ferryAssets({ rootDir, cacheDir });

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 1 });
});

test('Should share the cache with a second checkout', async () => {
  const first = await createRepository();
  const second = await createRepository();

  await ferryAssets({ rootDir: first.rootDir, cacheDir: first.cacheDir });

  expect(await ferryAssets({ rootDir: second.rootDir, cacheDir: first.cacheDir })).toEqual({ configs: 1, files: 2, reused: 1 });

  expect(existsSync(join(second.rootDir, 'public/images/hero.avif'))).toBe(true);
});

test('Should reject an invalid config with its path', async () => {
  const { rootDir, cacheDir } = await createRepository();

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'avif' }] }));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('Invalid sources/ferryassets.json');
});

test('Should record every encoded file in the lock', async () => {
  const { rootDir, cacheDir } = await createRepository();

  await ferryAssets({ rootDir, cacheDir });

  const lock: Lock = JSON.parse(readFileSync(join(rootDir, 'sources/ferryassets.lock.json'), 'utf8'));

  expect(Object.keys(lock.outputs['../public/images'])).toEqual(['hero.avif']);

  expect(lock.outputs['../public/images']['hero.avif'].output).toMatch(/^[0-9a-f]{40}$/);
});

test('Should keep a committed output on a machine with an empty cache', async () => {
  const { rootDir, cacheDir } = await createRepository();

  await ferryAssets({ rootDir, cacheDir });

  const committed = readFileSync(join(rootDir, 'public/images/hero.avif'));
  const otherCacheDir = join(rootDir, '.other-cache');

  expect(await ferryAssets({ rootDir, cacheDir: otherCacheDir })).toEqual({ configs: 1, files: 2, reused: 1 });

  expect(readFileSync(join(rootDir, 'public/images/hero.avif')).equals(committed)).toBe(true);

  expect(readdirSync(join(otherCacheDir, 'files'))).toHaveLength(1);

  expect(readFileSync(join(rootDir, 'generated/images.ts'), 'utf8')).toContain('"width": 32');
});

test('Should keep a committed output when the cache holds other bytes for the same source', async () => {
  const { rootDir, cacheDir } = await createRepository();

  await ferryAssets({ rootDir, cacheDir });

  const committed = readFileSync(join(rootDir, 'public/images/hero.avif'));
  const [cacheFile] = readdirSync(join(cacheDir, 'files'));

  // Stands in for a cache filled on another CPU, whose encoder wrote different bytes.
  writeFileSync(join(cacheDir, 'files', cacheFile), Buffer.concat([committed, Buffer.from([0])]));

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 1 });

  expect(readFileSync(join(rootDir, 'public/images/hero.avif')).equals(committed)).toBe(true);
});

test('Should keep the lock when an uncommitted output is encoded again', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const lockPath = join(rootDir, 'sources/ferryassets.lock.json');

  await ferryAssets({ rootDir, cacheDir });

  const lock: Lock = JSON.parse(readFileSync(lockPath, 'utf8'));

  // Stands in for a lock written on another CPU, whose output is not committed and so missing here.
  lock.outputs['../public/images']['hero.avif'].output = 'f'.repeat(40);
  writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
  rmSync(join(rootDir, 'public/images/hero.avif'));
  rmSync(cacheDir, { recursive: true });

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 0 });

  expect(existsSync(join(rootDir, 'public/images/hero.avif'))).toBe(true);

  expect(JSON.parse(readFileSync(lockPath, 'utf8'))).toEqual(lock);

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 1 });
});

test('Should encode again and update the lock when the source changes', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const lockPath = join(rootDir, 'sources/ferryassets.lock.json');

  await ferryAssets({ rootDir, cacheDir });

  const before: Lock = JSON.parse(readFileSync(lockPath, 'utf8'));

  await sharp({ create: { width: 64, height: 64, channels: 4, background: { r: 10, g: 20, b: 200, alpha: 1 } } })
    .png()
    .toFile(join(rootDir, 'sources/01-hero.png'));

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 0 });

  expect(await sharp(join(rootDir, 'public/images/hero.avif')).metadata()).toMatchObject({ width: 32, height: 32 });

  const after: Lock = JSON.parse(readFileSync(lockPath, 'utf8'));

  expect(after.outputs['../public/images']['hero.avif'].source).not.toBe(before.outputs['../public/images']['hero.avif'].source);
});

test('Should encode once for two outputs with the same settings', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const config: Config = {
    outputs: [
      { type: 'avif', to: '../public/first', width: 32 },
      { type: 'avif', to: '../public/second', width: 32 },
    ],
  };

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify(config));

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 1 });

  expect(readFileSync(join(rootDir, 'public/first/01-hero.avif')).equals(readFileSync(join(rootDir, 'public/second/01-hero.avif')))).toBe(true);
});

test('Should run an output type passed in outputs next to the built-in ones', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const stampOutput = defineOutput({
    schema: z.object({ type: z.literal('stamp'), to: z.string(), text: z.string() }),
    run: async ({ params, context }) => {
      writeFileSync(join(context.rootDir, params.to), params.text);

      return [{ reused: false }];
    },
  });

  writeFileSync(
    join(rootDir, 'sources/ferryassets.json'),
    JSON.stringify({
      outputs: [
        { type: 'stamp', to: 'public/STAMP', text: 'ferried' },
        { type: 'copy', files: { LICENSE: { to: ['public/LICENSE'] } } },
      ],
    }),
  );

  expect(await ferryAssets({ rootDir, cacheDir, outputs: [stampOutput] })).toEqual({ configs: 1, files: 2, reused: 0 });

  expect(readFileSync(join(rootDir, 'public/STAMP'), 'utf8')).toBe('ferried');

  expect(readFileSync(join(rootDir, 'public/LICENSE'), 'utf8')).toBe('MIT');
});

test('Should replace a built-in output type with one of the same type', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const copyOutput = defineOutput({
    schema: z.object({ type: z.literal('copy'), files: z.record(z.string(), z.object({ to: z.array(z.string()) })) }),
    run: async ({ sourceDir, params, context }) => {
      for (const [fileName, { to }] of Object.entries(params.files)) {
        for (const target of to) {
          writeFileSync(join(context.rootDir, target), readFileSync(join(sourceDir, fileName), 'utf8').toLowerCase());
        }
      }

      return [{ reused: false }];
    },
  });

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'copy', files: { LICENSE: { to: ['public/LICENSE'] } } }] }));

  await ferryAssets({ rootDir, cacheDir, outputs: [copyOutput] });

  expect(readFileSync(join(rootDir, 'public/LICENSE'), 'utf8')).toBe('mit');
});

test('Should reject a config with a type no output defines', async () => {
  const { rootDir, cacheDir } = await createRepository();

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'stamp', to: 'public/STAMP' }] }));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('Invalid sources/ferryassets.json');
});

test('Should reject an option the output does not know', async () => {
  const { rootDir, cacheDir } = await createRepository();

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'avif', to: '../public/images', widht: 32 }] }));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow(/Invalid sources\/ferryassets\.json:[\s\S]*widht/);
});

test('Should name the config whose JSON is broken', async () => {
  const { rootDir, cacheDir } = await createRepository();

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), '{ "outputs": [], }');

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('Invalid sources/ferryassets.json');
});

test('Should fail naming both sources when two images become one avif file', async () => {
  const { rootDir, cacheDir } = await createRepository();

  await sharp({ create: { width: 32, height: 64, channels: 4, background: { r: 10, g: 20, b: 200, alpha: 1 } } })
    .png()
    .toFile(join(rootDir, 'sources/02-hero.png'));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('avif — 01-hero.png and 02-hero.png both become hero.avif');

  expect(existsSync(join(rootDir, 'public/images'))).toBe(false);
});

test('Should keep the cached files of a project output apart from the built-in one', async () => {
  const { rootDir, cacheDir } = await createRepository();

  await ferryAssets({ rootDir, cacheDir });

  // A copy of the built-in output, as a project would register it from ferryassets.config.ts.
  expect(await ferryAssets({ rootDir, cacheDir, outputs: [{ ...avifOutput }] })).toEqual({ configs: 1, files: 2, reused: 0 });

  expect(readdirSync(join(cacheDir, 'files'))).toHaveLength(2);

  expect(await ferryAssets({ rootDir, cacheDir, outputs: [{ ...avifOutput }] })).toEqual({ configs: 1, files: 2, reused: 1 });
});

test('Should keep the valid entries of a cache map with a broken one', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const cacheMapPath = join(cacheDir, 'cache.json');

  await ferryAssets({ rootDir, cacheDir });

  const cacheMap = JSON.parse(readFileSync(cacheMapPath, 'utf8'));
  const [hash] = Object.keys(cacheMap.entries);

  cacheMap.entries.abc = { lastUsedAt: '' };
  writeFileSync(cacheMapPath, JSON.stringify(cacheMap));

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 1 });

  expect(Object.keys(JSON.parse(readFileSync(cacheMapPath, 'utf8')).entries)).toEqual([hash]);
});

test('Should name the config and the type when an output fails', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const stampOutput = defineOutput({
    schema: z.strictObject({ type: z.literal('stamp') }),
    run: async () => {
      throw new TypeError('stamp is broken');
    },
  });

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'stamp' }] }));

  await expect(ferryAssets({ rootDir, cacheDir, outputs: [stampOutput] })).rejects.toThrow('sources/ferryassets.json — the stamp output failed: stamp is broken');
});

test('Should reject an invalid result of an output before it reaches the cache', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const stampOutput = defineOutput({
    schema: z.strictObject({ type: z.literal('stamp') }),
    run: async () => {
      return [{ reused: false, cache: { hash: '../../escape', entry: { width: 1, height: 1, lastUsedAt: '' } } }];
    },
  });

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'stamp' }] }));

  await expect(ferryAssets({ rootDir, cacheDir, outputs: [stampOutput] })).rejects.toThrow('sources/ferryassets.json — the stamp output returned an invalid result');

  expect(existsSync(join(cacheDir, 'cache.json'))).toBe(false);
});

test('Should run an output whose schema checks a value asynchronously', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const stampOutput = defineOutput({
    schema: z.strictObject({ type: z.literal('stamp'), to: z.string().refine(async (to) => to.startsWith('public/')), text: z.string() }),
    run: async ({ params, context }) => {
      writeFileSync(join(context.rootDir, params.to), params.text);

      return [{ reused: false }];
    },
  });

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'stamp', to: 'public/STAMP', text: 'ferried' }] }));

  expect(await ferryAssets({ rootDir, cacheDir, outputs: [stampOutput] })).toEqual({ configs: 1, files: 1, reused: 0 });

  expect(readFileSync(join(rootDir, 'public/STAMP'), 'utf8')).toBe('ferried');
});

test('Should reject an output whose type allows several values', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const stampOutput = defineOutput({
    schema: z.strictObject({ type: z.literal(['stamp', 'stamp-v2']) }),
    run: async () => {
      return [];
    },
  });

  await expect(ferryAssets({ rootDir, cacheDir, outputs: [stampOutput] })).rejects.toThrow(/Invalid outputs:[\s\S]*one string literal/);
});

test('Should reject two outputs with the same type', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const stampOutput = defineOutput({
    schema: z.strictObject({ type: z.literal('stamp') }),
    run: async () => {
      return [];
    },
  });

  await expect(ferryAssets({ rootDir, cacheDir, outputs: [stampOutput, { ...stampOutput }] })).rejects.toThrow('Two outputs have the type "stamp"');
});

test('Should list the files a copy of the same config placed', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const config: Config = {
    outputs: [
      { type: 'copy', files: { LICENSE: { to: ['public/legal/LICENSE'] } } },
      { type: 'manifest-ts', folder: 'public/legal', path: '../generated/legal.ts', exportName: 'legal', typeName: 'Legal', srcPrefix: '/legal/' },
    ],
  };

  mkdirSync(join(rootDir, 'public/legal'));
  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify(config));

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 0 });

  expect(readFileSync(join(rootDir, 'generated/legal.ts'), 'utf8')).toContain('"src": "/legal/LICENSE"');
});

test('Should copy a whole folder, list it and drop a deleted source from both', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const config: Config = {
    outputs: [
      { type: 'copy', to: 'public/email', include: ['*.png', 'LICENSE'] },
      { type: 'manifest-ts', folder: 'public/email', path: '../generated/email.ts', exportName: 'email', typeName: 'Email', srcPrefix: '/email/', size: false },
    ],
  };

  writeFileSync(join(rootDir, 'sources/notes.txt'), 'not copied');
  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify(config));

  await ferryAssets({ rootDir, cacheDir });

  expect(readdirSync(join(rootDir, 'public/email')).sort()).toEqual(['01-hero.png', 'LICENSE']);

  expect(readFileSync(join(rootDir, 'generated/email.ts'), 'utf8')).toContain('"src": "/email/LICENSE"');

  expect((JSON.parse(readFileSync(join(rootDir, 'sources/ferryassets.lock.json'), 'utf8')) as Lock).outputs['public/email']).toHaveProperty(['LICENSE']);

  rmSync(join(rootDir, 'sources/LICENSE'));

  await ferryAssets({ rootDir, cacheDir });

  expect(readdirSync(join(rootDir, 'public/email'))).toEqual(['01-hero.png']);

  expect(readFileSync(join(rootDir, 'generated/email.ts'), 'utf8')).not.toContain('LICENSE');
});

test('Should copy every file but dotfiles and the ferryassets files without include', async () => {
  const { rootDir, cacheDir } = await createRepository();

  writeFileSync(join(rootDir, 'sources/.DS_Store'), '');
  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'copy', to: 'public/all' }] }));

  await ferryAssets({ rootDir, cacheDir });

  await ferryAssets({ rootDir, cacheDir });

  expect(readdirSync(join(rootDir, 'public/all')).sort()).toEqual(['01-hero.png', 'LICENSE']);
});

test('Should keep a copy whose source is gone when it was changed since, and one only left out by exclude', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const configPath = join(rootDir, 'sources/ferryassets.json');

  writeFileSync(join(rootDir, 'sources/NOTICE'), 'notice');
  writeFileSync(configPath, JSON.stringify({ outputs: [{ type: 'copy', to: 'public/legal' }] }));

  await ferryAssets({ rootDir, cacheDir });

  writeFileSync(join(rootDir, 'public/legal/LICENSE'), 'edited by hand');
  rmSync(join(rootDir, 'sources/LICENSE'));
  writeFileSync(configPath, JSON.stringify({ outputs: [{ type: 'copy', to: 'public/legal', exclude: ['NOTICE'] }] }));

  await ferryAssets({ rootDir, cacheDir });

  expect(readdirSync(join(rootDir, 'public/legal')).sort()).toEqual(['01-hero.png', 'LICENSE', 'NOTICE']);
});

test('Should never remove an encoded file recorded under the same target', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const configPath = join(rootDir, 'ferryassets.json');

  // A config in the root, so `out` of avif (relative to the config) and of copy (relative to the root) is
  // one folder and one key of the lock.
  renameSync(join(rootDir, 'sources/01-hero.png'), join(rootDir, '01-hero.png'));
  renameSync(join(rootDir, 'sources/LICENSE'), join(rootDir, 'LICENSE'));
  rmSync(join(rootDir, 'sources'), { recursive: true });
  writeFileSync(
    configPath,
    JSON.stringify({
      outputs: [
        { type: 'avif', to: 'out' },
        { type: 'copy', to: 'out', include: ['LICENSE'] },
      ],
    }),
  );

  await ferryAssets({ rootDir, cacheDir });

  writeFileSync(configPath, JSON.stringify({ outputs: [{ type: 'copy', to: 'out', include: ['LICENSE'] }] }));
  rmSync(join(rootDir, '01-hero.png'));

  await ferryAssets({ rootDir, cacheDir });

  expect(readdirSync(join(rootDir, 'out')).sort()).toEqual(['01-hero.avif', 'LICENSE']);
});

test('Should fail a copy that sets both files and to, or neither', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const configPath = join(rootDir, 'sources/ferryassets.json');

  writeFileSync(configPath, JSON.stringify({ outputs: [{ type: 'copy', to: 'public/all', files: { LICENSE: { to: ['public/LICENSE'] } } }] }));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('use either `files` or `to`');

  writeFileSync(configPath, JSON.stringify({ outputs: [{ type: 'copy' }] }));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('set `files` (single files) or `to`');

  writeFileSync(configPath, JSON.stringify({ outputs: [{ type: 'copy', include: ['*.png'], files: { LICENSE: { to: ['public/LICENSE'] } } }] }));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('`include` and `exclude` work only with `to`');
});

test('Should keep the lock of a folder copy whose target in another repository is missing on this machine', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const otherRepository = mkdtempSync(join(tmpdir(), 'ferryassets-other-'));
  const lockPath = join(rootDir, 'sources/ferryassets.lock.json');

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'copy', to: join(otherRepository, 'legal') }] }));

  await ferryAssets({ rootDir, cacheDir });

  const lock = readFileSync(lockPath, 'utf8');

  rmSync(otherRepository, { recursive: true });

  await ferryAssets({ rootDir, cacheDir });

  expect(readFileSync(lockPath, 'utf8')).toBe(lock);
});

test('Should skip a listed file whose target in another repository is missing on this machine', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const missingRepository = join(tmpdir(), `ferryassets-missing-${Date.now()}`);

  writeFileSync(join(rootDir, 'sources/ferryassets.json'), JSON.stringify({ outputs: [{ type: 'copy', files: { LICENSE: { to: [join(missingRepository, 'LICENSE'), 'public/LICENSE'] } } }] }));

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 1, reused: 0 });
  expect(readFileSync(join(rootDir, 'public/LICENSE'), 'utf8')).toBe('MIT');
});

test('Should fail a copy whose target directory in the repository is missing', async () => {
  const { rootDir, cacheDir } = await createRepository();
  const configPath = join(rootDir, 'sources/ferryassets.json');

  writeFileSync(configPath, JSON.stringify({ outputs: [{ type: 'copy', to: 'public/email/01-welcome' }] }));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow(
    'copy — target directory not found: public/email (needed for public/email/01-welcome). Create it and keep a tracked file in it, such as .gitkeep, so it also exists in a fresh checkout.',
  );

  writeFileSync(configPath, JSON.stringify({ outputs: [{ type: 'copy', files: { LICENSE: { to: ['public/legal/LICENSE'] } } }] }));

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('copy — target directory not found: public/legal (needed for public/legal/LICENSE)');
});
