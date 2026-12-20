import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { z } from 'zod';
import { androidResOutput } from './androidResOutput.js';
import { androidResOutputSchema } from './schemas/androidResOutputSchema.js';

const createRepository = async ({ sources }: { sources: Record<string, boolean> }) => {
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

  // Runs the output alone, the way ferryassets does for one entry of a config.
  const run = (params: z.input<typeof androidResOutputSchema>) => {
    return androidResOutput.run({
      sourceDir,
      params: androidResOutputSchema.parse(params),
      context: { rootDir, cacheDir: join(rootDir, '.cache'), cacheMap: { version: 1, entries: {} }, cacheNamespace: '' },
    });
  };

  return { run, resDir };
};

const target = 'app/res/drawable-nodpi';

test('Should write webp with alpha under a snake_case name', async () => {
  const { resDir, run } = await createRepository({ sources: { 'Blue-Sky.png': true } });

  await run({ type: 'android-res', to: target, prefix: 'Sample-Tile-', width: 32 });

  expect(readdirSync(resDir)).toEqual(['sample_tile_blue_sky.webp']);

  expect(await sharp(join(resDir, 'sample_tile_blue_sky.webp')).metadata()).toMatchObject({ format: 'webp', width: 32, height: 16, hasAlpha: true });
});

test('Should write lossless webp at quality 100', async () => {
  const { resDir, run } = await createRepository({ sources: { 'b.png': true } });

  await run({ type: 'android-res', to: target, prefix: 'a', quality: 100 });

  expect(await sharp(join(resDir, 'a_b.webp')).metadata()).toMatchObject({ format: 'webp', width: 64, height: 32 });
});

test('Should write png and prefix a leading digit with an underscore', async () => {
  const { resDir, run } = await createRepository({ sources: { '01-hero.png': false } });

  await run({ type: 'android-res', to: target, prefix: '3d', format: 'png', stripNumberPrefix: true });

  expect(readdirSync(resDir)).toEqual(['_3d_hero.png']);

  expect(await sharp(join(resDir, '_3d_hero.png')).metadata()).toMatchObject({ format: 'png' });
});

test('Should delete only files of its own prefix and keep .gitignore', async () => {
  const { resDir, run } = await createRepository({ sources: { 'new.png': false } });

  writeFileSync(join(resDir, '.gitignore'), '*\n!.gitignore\n');
  writeFileSync(join(resDir, 'site_hero_old.webp'), 'stale');
  writeFileSync(join(resDir, 'site_hero_old.png'), 'stale');
  writeFileSync(join(resDir, 'site_heroes_other.webp'), 'other');
  writeFileSync(join(resDir, 'sample_tile_x.webp'), 'other');

  await run({ type: 'android-res', to: target, prefix: 'site-hero', files: ['new'] });

  expect(readdirSync(resDir).sort()).toEqual(['.gitignore', 'sample_tile_x.webp', 'site_hero_new.webp', 'site_heroes_other.webp']);

  expect(readFileSync(join(resDir, '.gitignore'), 'utf8')).toBe('*\n!.gitignore\n');

  expect(readFileSync(join(resDir, 'sample_tile_x.webp'), 'utf8')).toBe('other');
});

test('Should fail naming both files when two sources get the same name', async () => {
  const { resDir, run } = await createRepository({ sources: { 'link-a.png': false, 'Link a.png': false } });

  writeFileSync(join(resDir, 'p_keep.webp'), 'keep');

  await expect(run({ type: 'android-res', to: target, prefix: 'p' })).rejects.toThrow(/Link a\.png and link-a\.png both become p_link_a\.webp/);

  expect(existsSync(join(resDir, 'p_keep.webp'))).toBe(true);
});

test('Should reject a target that is not a res resource folder', async () => {
  const { run } = await createRepository({ sources: { 'a.png': false } });

  expect(() => run({ type: 'android-res', to: 'app/src', prefix: 'p' })).toThrow('to must be a drawable-* or raw folder directly in a res folder');
});

test('Should delete its own stale files for a prefix that ends in an underscore', async () => {
  const { resDir, run } = await createRepository({ sources: { 'new.png': false } });

  writeFileSync(join(resDir, 'ic_old.webp'), 'stale');

  await run({ type: 'android-res', to: target, prefix: 'ic_' });

  expect(readdirSync(resDir)).toEqual(['ic_new.webp']);
});
