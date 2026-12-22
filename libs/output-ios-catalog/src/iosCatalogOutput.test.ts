import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { z } from 'zod';
import { iosCatalogOutput } from './iosCatalogOutput.js';
import { iosCatalogOutputSchema } from './schemas/iosCatalogOutputSchema.js';

const createRepository = async ({ names }: { names: string[] }) => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));
  const sourceDir = join(rootDir, 'sources');
  mkdirSync(sourceDir);
  mkdirSync(join(rootDir, 'app/Shared'), { recursive: true });

  for (const name of names) {
    await sharp({ create: { width: 8, height: 8, channels: 4, background: { r: 200, g: 120, b: 40, alpha: 1 } } })
      .png()
      .toFile(join(sourceDir, `${name}.png`));
  }

  // Runs the output alone, the way ferryassets does for one entry of a config.
  const run = (params: Partial<z.input<typeof iosCatalogOutputSchema>> = {}) => {
    return iosCatalogOutput.run({
      sourceDir,
      params: iosCatalogOutputSchema.parse({
        type: 'ios-catalog',
        to: 'app/Shared/Paper.xcassets',
        prefix: 'paper-',
        manifest: { path: 'app/Shared/generated/PaperImage.swift', enumName: 'PaperImage' },
        ...params,
      }),
      context: { rootDir, cacheDir: join(rootDir, '.cache'), cacheMap: { version: 1, entries: {} }, cacheNamespace: '' },
    });
  };

  return { run, sourceDir, manifestPath: join(rootDir, 'app/Shared/generated/PaperImage.swift') };
};

test('Should write a Swift enum with one case per image of the catalog', async () => {
  const { run, manifestPath } = await createRepository({ names: ['create-chat-1', 'no-cards', '404', 'default'] });

  expect(await run()).toHaveLength(4);

  expect(readFileSync(manifestPath, 'utf8')).toMatchInlineSnapshot(`
    "// GENERATED FILE — do not edit by hand. Regenerate with \`npx ferryassets\`.
    import DeveloperToolsSupport
    import Foundation

    enum PaperImage: String, CaseIterable {
        case _404 = "404"
        case createChat1 = "create-chat-1"
        case \`default\` = "default"
        case noCards = "no-cards"

        /// The name of the image in the asset catalog.
        var name: String {
            "paper-\\(rawValue)"
        }

        /// The image, for \`Image(_:)\` and \`UIImage(resource:)\`.
        var image: ImageResource {
            ImageResource(name: name, bundle: .main)
        }
    }
    "
  `);
});

test('Should drop the case of a deleted image and leave an unchanged manifest untouched', async () => {
  const { run, sourceDir, manifestPath } = await createRepository({ names: ['no-cards', 'error'] });

  await run();

  const writtenAt = statSync(manifestPath).mtimeMs;

  await run();

  expect(statSync(manifestPath).mtimeMs).toBe(writtenAt);

  rmSync(join(sourceDir, 'error.png'));
  await run();

  expect(readFileSync(manifestPath, 'utf8')).not.toContain('case error');
  expect(readFileSync(manifestPath, 'utf8')).toContain('case noCards = "no-cards"');
});

test('Should fail when two images become the same Swift case', async () => {
  const { run } = await createRepository({ names: ['no-cards', 'no_cards'] });

  await expect(run()).rejects.toThrow('ios-catalog — no-cards and no_cards would both become the Swift case noCards');
});

test('Should write no manifest without the option', async () => {
  const { run, manifestPath } = await createRepository({ names: ['no-cards'] });

  await run({ manifest: undefined });

  expect(existsSync(manifestPath)).toBe(false);
});
