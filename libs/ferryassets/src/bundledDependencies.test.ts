import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { expect, test } from 'vitest';

const libsDir = join(__dirname, '..', '..');

// The private packages are bundled into ferryassets, so npm installs only what ferryassets itself lists,
// as a dependency or (zod, shared with the project's own schemas) as a peer dependency.
test('Should list every runtime dependency of the bundled packages in ferryassets', () => {
  const { dependencies, peerDependencies } = JSON.parse(readFileSync(join(libsDir, 'ferryassets', 'package.json'), 'utf8'));
  const provided = { ...dependencies, ...peerDependencies };

  // Only package folders: a `.DS_Store` or a folder left without a package.json is no bundled package.
  for (const entry of readdirSync(libsDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'ferryassets' || !existsSync(join(libsDir, entry.name, 'package.json'))) {
      continue;
    }

    const bundled = JSON.parse(readFileSync(join(libsDir, entry.name, 'package.json'), 'utf8'));

    for (const [dependency, range] of Object.entries(bundled.dependencies ?? {})) {
      expect({ package: bundled.name, dependency, range: provided[dependency] }).toEqual({ package: bundled.name, dependency, range });
    }
  }
});
