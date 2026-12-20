#!/usr/bin/env node
import { resolve } from 'path';
import { parseArgs } from 'util';
import { ferryAssets } from './ferryAssets.js';
import { loadProjectConfig } from './utils/loadProjectConfig.js';
import { resolveCacheDir } from './utils/resolveCacheDir.js';
import { resolveRootDir } from './utils/resolveRootDir.js';

const { values } = parseArgs({
  options: {
    root: { type: 'string' },
    'cache-dir': { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help) {
  console.info(`Usage: ferryassets [--root <dir>] [--cache-dir <dir>]

Runs every ferryassets.json under the root, with the output types of ferryassets.config.ts when the root has one.

  --root <dir>        Where to look for configs. Default: the top of the current git checkout.
  --cache-dir <dir>   Where to keep the cache. Default: $FERRYASSETS_CACHE_DIR, else <git common dir>/ferryassets,
                      shared by the main checkout and all its worktrees.`);
  process.exit(0);
}

const rootDir = values.root ? resolve(values.root) : resolveRootDir({ cwd: process.cwd() });

// The CLI is the one place that reads the environment; the library takes everything as arguments.
// eslint-disable-next-line no-process-env
const cacheDir = resolveCacheDir({ rootDir, cacheDir: values['cache-dir'] ?? process.env.FERRYASSETS_CACHE_DIR });

loadProjectConfig({ rootDir })
  .then(({ outputs }) => ferryAssets({ rootDir, cacheDir, outputs }))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);

    // An error of the code itself (a TypeError in an output of the project) also shows where it happened;
    // the plain errors that ferryassets and the outputs throw on purpose say enough in their message.
    if (error instanceof Error && error.cause instanceof Error && error.cause.name !== 'Error') {
      console.error(`\n${error.cause.stack}`);
    }

    process.exitCode = 1;
  });
