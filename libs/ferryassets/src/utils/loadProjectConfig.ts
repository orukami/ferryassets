import { existsSync } from 'fs';
import { createJiti } from 'jiti';
import { basename, resolve } from 'path';
import { z } from 'zod';
import { constants } from '../constants.js';
import { resolveOwnModules } from './resolveOwnModules.js';
import { projectConfigSchema } from '../schemas/projectConfigSchema.js';

export type LoadProjectConfigArgs = {
  rootDir: string;
};

// Loads `ferryassets.config.ts` (or `.mts`, `.js`, `.mjs`) from the root, or an empty config when there is
// none. jiti runs TypeScript without a build step, so an output copied into the project stays a `.ts` file.
export const loadProjectConfig = async ({ rootDir }: LoadProjectConfigArgs) => {
  const configPath = constants.PROJECT_CONFIG_NAMES.map((name) => resolve(rootDir, name)).find((path) => existsSync(path));

  if (!configPath) {
    return projectConfigSchema.parse({});
  }

  const configName = basename(configPath);

  // `moduleCache: false`, so a process that calls this again sees changed TypeScript and CommonJS files. A
  // `.mjs` (or ESM `.js`) config goes to Node's own ESM loader, which keeps the first version until restart.
  const module = await createJiti(configPath, { moduleCache: false, alias: resolveOwnModules() })
    .import<Record<string, unknown>>(configPath)
    .catch((error: unknown) => {
      throw new Error(`Could not load ${configName}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    });

  // Without this check a config with only named exports would load as no outputs at all.
  if (!('default' in module)) {
    throw new Error(`Invalid ${configName}: no default export. Export the config as \`export default defineConfig({ outputs: [...] })\`.`);
  }

  const parsed = projectConfigSchema.safeParse(module.default);

  if (!parsed.success) {
    throw new Error(`Invalid ${configName}:\n${z.prettifyError(parsed.error)}`);
  }

  return parsed.data;
};
