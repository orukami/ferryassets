import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { z } from 'zod';
import { manifestTsOutput } from './manifestTsOutput.js';
import { manifestTsOutputSchema } from './schemas/manifestTsOutputSchema.js';

const createRepository = async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));
  const sourceDir = join(rootDir, 'sources');
  const folderDir = join(rootDir, 'public/icons');
  mkdirSync(sourceDir);
  mkdirSync(folderDir, { recursive: true });

  writeFileSync(join(folderDir, 'apple.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 12"></svg>');
  writeFileSync(join(folderDir, 'notes.txt'), 'text');
  await sharp({ create: { width: 64, height: 32, channels: 4, background: { r: 200, g: 120, b: 40, alpha: 1 } } })
    .png()
    .toFile(join(folderDir, 'logo.png'));

  // Runs the output alone, the way ferryassets does for one entry of a config.
  const run = (params: Partial<z.input<typeof manifestTsOutputSchema>> = {}) => {
    return manifestTsOutput.run({
      sourceDir,
      params: manifestTsOutputSchema.parse({ type: 'manifest-ts', folder: 'public/icons', path: '../generated/icons.ts', exportName: 'icons', typeName: 'Icon', srcPrefix: '/icons/', ...params }),
      context: { rootDir, cacheDir: join(rootDir, '.cache'), cacheMap: { version: 1, entries: {} }, cacheNamespace: '' },
    });
  };

  return { run, rootDir, folderDir, manifestPath: join(rootDir, 'generated/icons.ts') };
};

test('Should list every file with its src and the size of images', async () => {
  const { run, manifestPath } = await createRepository();

  expect(await run()).toEqual([{ reused: false }]);

  expect(readFileSync(manifestPath, 'utf8')).toMatchInlineSnapshot(`
    "// GENERATED FILE — do not edit by hand. Regenerate with \`npx ferryassets\`.
    export type Icon = {
      src: string;
      width?: number;
      height?: number;
    };

    export const icons = {
      "apple": {
        "src": "/icons/apple.svg",
        "width": 24,
        "height": 12
      },
      "logo": {
        "src": "/icons/logo.png",
        "width": 64,
        "height": 32
      },
      "notes": {
        "src": "/icons/notes.txt"
      }
    } satisfies Record<string, Icon>;
    "
  `);
});

test('Should list only what include lets in and exclude does not remove', async () => {
  const { run, manifestPath, folderDir } = await createRepository();

  writeFileSync(join(folderDir, 'draft-apple.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"></svg>');
  writeFileSync(join(folderDir, '.DS_Store'), '');

  await run({ include: ['*.svg', 'logo.png'], exclude: ['draft-*'] });

  const content = readFileSync(manifestPath, 'utf8');

  expect(['/icons/apple.svg', '/icons/logo.png'].every((src) => content.includes(src))).toBe(true);

  expect(['draft-apple', 'notes', 'DS_Store'].some((name) => content.includes(name))).toBe(false);
});

test('Should list every file but dotfiles without include', async () => {
  const { run, manifestPath, folderDir } = await createRepository();

  writeFileSync(join(folderDir, '.DS_Store'), '');
  await run();

  expect(readFileSync(manifestPath, 'utf8')).not.toContain('DS_Store');
});

test('Should write src only when size is off', async () => {
  const { run, manifestPath } = await createRepository();

  await run({ size: false });

  expect(readFileSync(manifestPath, 'utf8')).toMatchInlineSnapshot(`
    "// GENERATED FILE — do not edit by hand. Regenerate with \`npx ferryassets\`.
    export type Icon = {
      src: string;
    };

    export const icons = {
      "apple": {
        "src": "/icons/apple.svg"
      },
      "logo": {
        "src": "/icons/logo.png"
      },
      "notes": {
        "src": "/icons/notes.txt"
      }
    } satisfies Record<string, Icon>;
    "
  `);
});

test('Should drop a removed file from the manifest', async () => {
  const { run, manifestPath, folderDir } = await createRepository();

  await run();
  rmSync(join(folderDir, 'apple.svg'));
  await run();

  expect(readFileSync(manifestPath, 'utf8')).not.toContain('apple');
});

test('Should fail when two files get the same key', async () => {
  const { run, manifestPath, folderDir } = await createRepository();

  writeFileSync(join(folderDir, 'logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"></svg>');

  await expect(run()).rejects.toThrow(/logo\.png and logo\.svg .* the key "logo"/);

  expect(existsSync(manifestPath)).toBe(false);

  await run({ exclude: ['logo.svg'] });

  expect(readFileSync(manifestPath, 'utf8')).toContain('/icons/logo.png');
});

test('Should not list a manifest written into the folder it lists', async () => {
  const { run, rootDir } = await createRepository();

  await run({ path: '../public/icons/icons.ts' });
  await run({ path: '../public/icons/icons.ts' });

  expect(readFileSync(join(rootDir, 'public/icons/icons.ts'), 'utf8')).not.toContain('"icons"');
});

test('Should fail when the folder does not exist', async () => {
  const { run } = await createRepository();

  await expect(run({ folder: 'public/missing' })).rejects.toThrow('manifest-ts — folder not found');
});

test('Should reject a misspelled option', () => {
  expect(manifestTsOutputSchema.safeParse({ type: 'manifest-ts', folder: 'a', path: 'b', exportName: 'c', typeName: 'D', srcPrefix: '/', inlcude: ['*.svg'] }).success).toBe(false);
});
