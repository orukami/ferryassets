import { Duration } from 'luxon';

export const constants = {
  // One config lives in each source directory, next to the files it ferries.
  CONFIG_NAME: 'ferryassets.json',
  // Committed next to the config: what every encoded output was made from and which bytes it holds, so a
  // machine whose encoder writes different bytes for the same source keeps the committed file.
  LOCK_NAME: 'ferryassets.lock.json',
  LOCK_VERSION: 1 as const,
  // The cache directory inside the git common dir, shared by the main checkout and every worktree.
  CACHE_DIR_NAME: 'ferryassets',
  CACHE_MAP_NAME: 'cache.json',
  CACHE_FILES_DIR_NAME: 'files',
  CACHE_MAP_VERSION: 1 as const,
  // An entry no run has used for this long is dropped together with its file. Long enough for a branch
  // that waits a few weeks for review to still find its images when it comes back.
  CACHE_ENTRY_TTL: Duration.fromObject({ days: 30 }),
  // Build output, dependencies and per-user state — none of it ever holds a config. Xcode and SwiftPM
  // write `build`, `.build`, `DerivedData`, `xcuserdata` and `.swiftpm` next to the sources.
  IGNORED_DIRS: new Set(['node_modules', 'dist', '.next', 'out', '.git', 'worktrees', 'build', '.build', 'DerivedData', 'xcuserdata', '.swiftpm']),
  IMAGE_EXTENSIONS: ['.png', '.jpg', '.jpeg', '.webp', '.tiff'],
  LQIP_WIDTH: 24,
  // AVIF encoder effort (0–9). Effort barely changes the file size (±1–2%, sometimes larger at 9), so there
  // is no reason to go slower than the sensible middle. The real size lever is the per-output `quality`.
  AVIF_EFFORT: 6,
};
