// `ferryassets/core`: everything an output type is written with. The built-in outputs import only from
// here, so a copy of one of them works in another project unchanged.
export { defineOutput } from './defineOutput.js';
export { cacheEntrySchema } from './schemas/cacheEntrySchema.js';
export { cacheMapSchema } from './schemas/cacheMapSchema.js';
export { lockEntrySchema } from './schemas/lockEntrySchema.js';
export { lockSchema } from './schemas/lockSchema.js';
export { outputResultSchema } from './schemas/outputResultSchema.js';
export type { CacheEntry } from './types/CacheEntry.js';
export type { CacheMap } from './types/CacheMap.js';
export type { FerryContext } from './types/FerryContext.js';
export type { Lock } from './types/Lock.js';
export type { LockEntry } from './types/LockEntry.js';
export type { OutputDefinition } from './types/OutputDefinition.js';
export type { OutputResult } from './types/OutputResult.js';
export type { OutputSchema } from './types/OutputSchema.js';
export type { RunOutputArgs } from './types/RunOutputArgs.js';
export { getCacheFilePath } from './utils/getCacheFilePath.js';
export { hashFile } from './utils/hashFile.js';
export { listFolderFiles } from './utils/listFolderFiles.js';
export { listSourceFiles } from './utils/listSourceFiles.js';
export { readLock } from './utils/readLock.js';
export { resolveInsideRoot } from './utils/resolveInsideRoot.js';
export { stripNumberPrefix } from './utils/stripNumberPrefix.js';
export { writeFileAtomic } from './utils/writeFileAtomic.js';
export { writeLock } from './utils/writeLock.js';
export { writeSwiftManifest } from './utils/writeSwiftManifest.js';
