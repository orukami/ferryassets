import { Duration } from 'luxon';

export const constants = {
  // One config lives in each source directory, next to the files it ferries.
  CONFIG_NAME: 'ferryassets.json',
  // The optional project config in the root, which adds or replaces output types. The first one found wins.
  PROJECT_CONFIG_NAMES: ['ferryassets.config.ts', 'ferryassets.config.mts', 'ferryassets.config.js', 'ferryassets.config.mjs'],
  // The cache directory inside the git common dir, shared by the main checkout and every worktree.
  CACHE_DIR_NAME: 'ferryassets',
  CACHE_MAP_NAME: 'cache.json',
  CACHE_MAP_VERSION: 1 as const,
  // The cache namespace of every output that is not built in (see `FerryContext.cacheNamespace`).
  PROJECT_CACHE_NAMESPACE: 'project',
  // An entry no run has used for this long is dropped together with its file. Long enough for a branch
  // that waits a few weeks for review to still find its images when it comes back.
  CACHE_ENTRY_TTL: Duration.fromObject({ days: 30 }),
  // Build output, dependencies and per-user state — none of it ever holds a config. Xcode and SwiftPM
  // write `build`, `.build`, `DerivedData`, `xcuserdata` and `.swiftpm` next to the sources.
  IGNORED_DIRS: new Set(['node_modules', 'dist', '.next', 'out', '.git', 'worktrees', 'build', '.build', 'DerivedData', 'xcuserdata', '.swiftpm']),
};
