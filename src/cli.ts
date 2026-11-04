#!/usr/bin/env node
import { resolve } from 'path';
import { parseArgs } from 'util';
import { ferryAssets } from './ferryAssets';
import { resolveCacheDir } from './utils/resolveCacheDir';
import { resolveRootDir } from './utils/resolveRootDir';

const { values } = parseArgs({
  options: {
    root: { type: 'string' },
    'cache-dir': { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help) {
  console.info(`Usage: ferryassets [--root <dir>] [--cache-dir <dir>]

Runs every ferryassets.json under the root.

  --root <dir>        Where to look for configs. Default: the top of the current git checkout.
  --cache-dir <dir>   Where to keep the cache. Default: $FERRYASSETS_CACHE_DIR, else <git common dir>/ferryassets,
                      shared by the main checkout and all its worktrees.`);
  process.exit(0);
}

const rootDir = values.root ? resolve(values.root) : resolveRootDir({ cwd: process.cwd() });

// The CLI is the one place that reads the environment; the library takes everything as arguments.
// eslint-disable-next-line no-process-env
const cacheDir = resolveCacheDir({ rootDir, cacheDir: values['cache-dir'] ?? process.env.FERRYASSETS_CACHE_DIR });

ferryAssets({ rootDir, cacheDir }).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
