import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { ferryAssets } from '../ferryAssets';
import { Config } from '../types/Config';

const createRepository = async ({ outputs, sources }: { outputs: Config['outputs']; sources: Record<string, boolean> }) => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));
  const sourceDir = join(rootDir, 'sources');
  const resDir = join(rootDir, 'app/res/drawable-nodpi');
  mkdirSync(sourceDir);
  mkdirSync(resDir, { recursive: true });

  for (const [fileName, transparent] of Object.entries(sources)) {
    await sharp({ create: { width: 64, height: 32, channels: 4, background: { r: 200, g: 120, b: 40, alpha: transparent ? 0.5 : 1 } } })
      .png()
      .toFile(join(sourceDir, fileName));
  }

  writeFileSync(join(sourceDir, 'ferryassets.json'), JSON.stringify({ outputs }));

  return { rootDir, cacheDir: join(rootDir, '.cache'), resDir };
};

const target = 'app/res/drawable-nodpi';

test('Should write webp with alpha under a snake_case name', async () => {
  const { rootDir, cacheDir, resDir } = await createRepository({
    outputs: [{ type: 'android-res', to: target, prefix: 'Sample-Tile-', width: 32 }],
    sources: { 'Blue-Sky.png': true },
  });

  await ferryAssets({ rootDir, cacheDir });

  expect(readdirSync(resDir)).toEqual(['sample_tile_blue_sky.webp']);

  expect(await sharp(join(resDir, 'sample_tile_blue_sky.webp')).metadata()).toMatchObject({ format: 'webp', width: 32, height: 16, hasAlpha: true });
});

test('Should write lossless webp at quality 100', async () => {
  const { rootDir, cacheDir, resDir } = await createRepository({
    outputs: [{ type: 'android-res', to: target, prefix: 'a', quality: 100 }],
    sources: { 'b.png': true },
  });

  await ferryAssets({ rootDir, cacheDir });

  expect(await sharp(join(resDir, 'a_b.webp')).metadata()).toMatchObject({ format: 'webp', width: 64, height: 32 });
});

test('Should write png and prefix a leading digit with an underscore', async () => {
  const { rootDir, cacheDir, resDir } = await createRepository({
    outputs: [{ type: 'android-res', to: target, prefix: '3d', format: 'png', stripNumberPrefix: true }],
    sources: { '01-hero.png': false },
  });

  await ferryAssets({ rootDir, cacheDir });

  expect(readdirSync(resDir)).toEqual(['_3d_hero.png']);

  expect(await sharp(join(resDir, '_3d_hero.png')).metadata()).toMatchObject({ format: 'png' });
});

test('Should delete only files of its own prefix and keep .gitignore', async () => {
  const { rootDir, cacheDir, resDir } = await createRepository({
    outputs: [{ type: 'android-res', to: target, prefix: 'site-hero', files: ['new'] }],
    sources: { 'new.png': false },
  });

  writeFileSync(join(resDir, '.gitignore'), '*\n!.gitignore\n');
  writeFileSync(join(resDir, 'site_hero_old.webp'), 'stale');
  writeFileSync(join(resDir, 'site_hero_old.png'), 'stale');
  writeFileSync(join(resDir, 'site_heroes_other.webp'), 'other');
  writeFileSync(join(resDir, 'sample_tile_x.webp'), 'other');

  await ferryAssets({ rootDir, cacheDir });

  expect(readdirSync(resDir).sort()).toEqual(['.gitignore', 'sample_tile_x.webp', 'site_hero_new.webp', 'site_heroes_other.webp']);

  expect(readFileSync(join(resDir, '.gitignore'), 'utf8')).toBe('*\n!.gitignore\n');

  expect(readFileSync(join(resDir, 'sample_tile_x.webp'), 'utf8')).toBe('other');
});

test('Should fail naming both files when two sources get the same name', async () => {
  const { rootDir, cacheDir, resDir } = await createRepository({
    outputs: [{ type: 'android-res', to: target, prefix: 'p' }],
    sources: { 'link-a.png': false, 'Link a.png': false },
  });

  writeFileSync(join(resDir, 'p_keep.webp'), 'keep');

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow(/Link a\.png and link-a\.png both become p_link_a\.webp/);

  expect(existsSync(join(resDir, 'p_keep.webp'))).toBe(true);
});

test('Should reject a target that is not a res resource folder', async () => {
  const { rootDir, cacheDir } = await createRepository({
    outputs: [{ type: 'android-res', to: 'app/src', prefix: 'p' }],
    sources: { 'a.png': false },
  });

  await expect(ferryAssets({ rootDir, cacheDir })).rejects.toThrow('Invalid sources/ferryassets.json');
});
