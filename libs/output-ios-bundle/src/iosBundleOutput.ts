import { defineOutput, listSourceFiles, resolveInsideRoot, writeSwiftManifest } from 'ferryassets/core';
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'fs';
import { dirname, parse, resolve } from 'path';
import sharp from 'sharp';
import { iosBundleOutputSchema } from './schemas/iosBundleOutputSchema.js';
import { swiftString } from './utils/swiftString.js';

// Places every PNG of the source directory into a plain folder of an iOS app target, optionally resized.
// Not an asset catalog on purpose: these images are read through `Bundle.main.url(forResource:)` and handed
// on as a `file://` URL, which a catalog cannot give. The bundle is flat, so `prefix` keeps names unique.
export const iosBundleOutput = defineOutput({
  schema: iosBundleOutputSchema,
  run: async ({ sourceDir, params, context }) => {
    const outputDir = resolveInsideRoot({ outputType: 'ios-bundle', rootDir: context.rootDir, path: params.to });

    // When the directory the folder lives in is missing, so is the app it belongs to (another repository
    // that is not checked out here), and the output is skipped.
    if (!existsSync(dirname(outputDir))) {
      console.warn(`  ios-bundle — skipped, directory not found: ${dirname(outputDir)}`);

      return [];
    }

    // Emptied first: the folder mirrors this source directory and nothing else, so a renamed source cannot
    // leave a stale file in the app bundle.
    rmSync(outputDir, { recursive: true, force: true });
    mkdirSync(outputDir, { recursive: true });

    const sources = listSourceFiles({ outputType: 'ios-bundle', sourceDir, extensions: ['.png'] });
    const prefix = params.prefix.replace(/-+$/, '');

    await Promise.all(
      sources.map(async (fileName) => {
        const outputPath = resolve(outputDir, `${prefix}-${parse(fileName).name}.png`);

        if (params.width) {
          await sharp(resolve(sourceDir, fileName)).resize({ width: params.width }).png().toFile(outputPath);
        } else {
          copyFileSync(resolve(sourceDir, fileName), outputPath);
        }
      }),
    );

    if (params.manifest) {
      writeSwiftManifest({
        outputType: 'ios-bundle',
        rootDir: context.rootDir,
        path: params.manifest.path,
        enumName: params.manifest.enumName,
        keys: sources.map((fileName) => parse(fileName).name),
        imports: ['Foundation'],
        members: [
          '    /// The name of the file in the app bundle, without the extension.',
          '    var name: String {',
          `        "${swiftString({ value: prefix })}-\\(rawValue)"`,
          '    }',
          '',
          '    /// The file in the app bundle, nil when it is not part of the target.',
          '    var url: URL? {',
          '        Bundle.main.url(forResource: name, withExtension: "png")',
          '    }',
        ].join('\n'),
      });
    }

    console.info(`  ios-bundle — ${sources.length} images to ${params.to}`);

    return sources.map(() => ({ reused: false }));
  },
});
