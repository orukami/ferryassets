import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { ferryAssets } from './ferryAssets';
import { Config } from './types/Config';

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
