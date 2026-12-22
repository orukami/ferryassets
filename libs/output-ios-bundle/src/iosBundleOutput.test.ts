import { mkdirSync, mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import sharp from 'sharp';
import { expect, test } from 'vitest';
import { iosBundleOutput } from './iosBundleOutput.js';
import { iosBundleOutputSchema } from './schemas/iosBundleOutputSchema.js';

test('Should write a Swift enum with the bundle URL of every image', async () => {
  const rootDir = mkdtempSync(join(tmpdir(), 'ferryassets-'));
  const sourceDir = join(rootDir, 'sources');
  mkdirSync(sourceDir);
  mkdirSync(join(rootDir, 'app/App/Resources'), { recursive: true });

  for (const name of ['summer-sale', 'winter']) {
    await sharp({ create: { width: 8, height: 8, channels: 4, background: { r: 200, g: 120, b: 40, alpha: 1 } } })
      .png()
      .toFile(join(sourceDir, `${name}.png`));
  }

  await iosBundleOutput.run({
    sourceDir,
    params: iosBundleOutputSchema.parse({
      type: 'ios-bundle',
      to: 'app/App/Resources/Covers',
      prefix: 'cover-',
      manifest: { path: 'app/App/generated/CoverImage.swift', enumName: 'CoverImage' },
    }),
    context: { rootDir, cacheDir: join(rootDir, '.cache'), cacheMap: { version: 1, entries: {} }, cacheNamespace: '' },
  });

  expect(readFileSync(join(rootDir, 'app/App/generated/CoverImage.swift'), 'utf8')).toMatchInlineSnapshot(`
    "// GENERATED FILE — do not edit by hand. Regenerate with \`npx ferryassets\`.
    import Foundation

    enum CoverImage: String, CaseIterable {
        case summerSale = "summer-sale"
        case winter = "winter"

        /// The name of the file in the app bundle, without the extension.
        var name: String {
            "cover-\\(rawValue)"
        }

        /// The file in the app bundle, nil when it is not part of the target.
        var url: URL? {
            Bundle.main.url(forResource: name, withExtension: "png")
        }
    }
    "
  `);
});
