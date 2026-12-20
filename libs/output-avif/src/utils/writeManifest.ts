import { mkdirSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import type { AvifOutputParams } from '../types/AvifOutputParams.js';
import type { ManifestEntry } from '../types/ManifestEntry.js';

export type WriteManifestArgs = {
  sourceDir: string;
  manifestConfig: NonNullable<AvifOutputParams['manifest']>;
  manifest: Record<string, ManifestEntry>;
};

// Writes the manifest as a TypeScript module, keys sorted so the file stays diffable between runs.
export const writeManifest = ({ sourceDir, manifestConfig, manifest }: WriteManifestArgs) => {
  const sorted: Record<string, ManifestEntry> = {};

  for (const key of Object.keys(manifest).sort()) {
    sorted[key] = manifest[key];
  }

  const lqipField = manifestConfig.lqip ? '  lqip: string;\n' : '';
  const content = `// GENERATED FILE — do not edit by hand. Regenerate with \`npx ferryassets\`.
export type ${manifestConfig.typeName} = {
  src: string;
${lqipField}  width: number;
  height: number;
};

export const ${manifestConfig.exportName} = ${JSON.stringify(sorted, null, 2)} satisfies Record<string, ${manifestConfig.typeName}>;
`;

  const manifestPath = resolve(sourceDir, manifestConfig.path);
  mkdirSync(dirname(manifestPath), { recursive: true });
  writeFileSync(manifestPath, content);
  console.info(`  ✓ manifest ${manifestConfig.exportName}`);
};
