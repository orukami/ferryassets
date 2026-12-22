import { mkdirSync, writeFileSync } from 'fs';
import { dirname } from 'path';
import type { ManifestEntry } from '../types/ManifestEntry.js';

export type WriteManifestArgs = {
  manifestPath: string;
  exportName: string;
  typeName: string;
  // The members of the entry type, one `name: type` each.
  typeFields: string[];
  manifest: Record<string, ManifestEntry>;
};

// Writes the manifest as a TypeScript module, keys sorted so the file stays diffable between runs.
export const writeManifest = ({ manifestPath, exportName, typeName, typeFields, manifest }: WriteManifestArgs) => {
  const sorted: Record<string, ManifestEntry> = {};

  for (const key of Object.keys(manifest).sort()) {
    sorted[key] = manifest[key];
  }

  const content = `// GENERATED FILE — do not edit by hand. Regenerate with \`npx ferryassets\`.
export type ${typeName} = {
${typeFields.map((field) => `  ${field};\n`).join('')}};

export const ${exportName} = ${JSON.stringify(sorted, null, 2)} satisfies Record<string, ${typeName}>;
`;

  mkdirSync(dirname(manifestPath), { recursive: true });
  writeFileSync(manifestPath, content);
};
