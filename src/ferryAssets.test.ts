import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { ferryAssets } from './ferryAssets';
import { Config } from './types/Config';
import { Lock } from './types/Lock';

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
