import { existsSync, readFileSync } from 'fs';
import { isAbsolute, resolve } from 'path';
import { toSwiftCaseName } from './toSwiftCaseName.js';
import { writeFileAtomic } from './writeFileAtomic.js';

export type WriteSwiftManifestArgs = {
  outputType: string;
  rootDir: string;
  // The Swift file, relative to the repository root (or absolute), because it belongs to the app.
  path: string;
  enumName: string;
  // One case per key, the file name without the extension; the key is the case's raw value.
  keys: string[];
  imports: string[];
  // Swift members added to the enum, e.g. a computed property that turns `rawValue` into the image.
  members: string;
};

// Writes a Swift enum with one case per file, so app code names an image by a case the compiler checks: when
// the file is deleted or renamed, the case is gone and every use of it stops compiling. Two keys that become
// the same case fail the run, naming both.
export const writeSwiftManifest = ({ outputType, rootDir, path, enumName, keys, imports, members }: WriteSwiftManifestArgs) => {
  const keyByCase = new Map<string, string>();

  for (const key of [...keys].sort()) {
    const caseName = toSwiftCaseName({ key });

    if (!caseName) {
      throw new Error(`${outputType} — ${key} has no letter or digit to name a Swift case after`);
    }

    const other = keyByCase.get(caseName);

    if (other !== undefined) {
      throw new Error(`${outputType} — ${other} and ${key} would both become the Swift case ${caseName}`);
    }

    keyByCase.set(caseName, key);
  }

  const cases = [...keyByCase].map(([caseName, key]) => {
    return `    case ${caseName} = ${JSON.stringify(key)}`;
  });
  const content = `// GENERATED FILE — do not edit by hand. Regenerate with \`npx ferryassets\`.
${imports.map((name) => `import ${name}`).join('\n')}

enum ${enumName}: String, CaseIterable {
${cases.join('\n')}

${members}
}
`;

  const manifestPath = isAbsolute(path) ? path : resolve(rootDir, path);

  // An unchanged manifest is not rewritten, so Xcode does not recompile the files that use it for nothing.
  if (!existsSync(manifestPath) || readFileSync(manifestPath, 'utf8') !== content) {
    writeFileAtomic({ path: manifestPath, data: content });
  }

  console.info(`  ✓ manifest ${enumName}`);
};
