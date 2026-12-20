# TypeScript Code Guidelines

## Exports and Files

Quick description: Only named exports, one exported symbol per file, and the file is named after that symbol. Enforced by `eslint.config.mjs`.

✅ DO:

```typescript
// src/utils/findConfigs.ts
export const findConfigs = ({ directory }: FindConfigsArgs) => {
  // Implementation
};
```

❌ DON'T:

```typescript
// src/utils/files.ts
export default function findConfigs(directory: string) {}
export const listSourceFiles = (sourceDir: string) => {};
```

### Key Points:

- No `export default` (exception: `*.config.mts`)
- One exported symbol per file, named after it; a package's `src/index.ts`, its API, is the only multi-export file

## One Function per File

Quick description: A file holds exactly one function — exported or not. A helper the main function needs goes into its own file next to it (usually `src/utils/<helperName>.ts`), named after the helper.

✅ DO:

```typescript
// src/utils/getCacheFilePath.ts
export const getCacheFilePath = ({ cacheDir, hash }: GetCacheFilePathArgs) => {
  return join(cacheDir, constants.CACHE_FILES_DIR_NAME, hash);
};

// src/utils/encodeImage.ts
import { getCacheFilePath } from './getCacheFilePath.js';
```

❌ DON'T:

```typescript
// src/utils/encodeImage.ts
const getCacheFilePath = (cacheDir: string, hash: string) => join(cacheDir, 'files', hash); // a second function in the file

export const encodeImage = async ({ sourcePath, params, context }: EncodeImageArgs) => {};
```

### Key Points:

- One function per file, top-level `const fn = () => {}` and `function fn() {}` alike, exported or not
- The function's own argument type (`XxxArgs`) stays in its file, right above the function
- Callbacks written inline inside the function (`.map((source) => ...)`, `.catch((error) => ...)`) are not separate functions
- Exception: test files may keep local test helpers

## One Type per File

Quick description: A standalone type gets its own file in `src/types/`, named after the type. A type derived from a zod schema is `z.infer` of that schema, never written by hand next to it.

✅ DO:

```typescript
// src/types/CacheEntry.ts
import { z } from 'zod';
import { cacheEntrySchema } from '../schemas/cacheEntrySchema.js';

export type CacheEntry = z.infer<typeof cacheEntrySchema>;
```

❌ DON'T:

```typescript
// src/types.ts — several types crammed into one file
export type CacheEntry = { width: number; height: number; lastUsedAt: string };
export type CacheMap = { version: 1; entries: Record<string, CacheEntry> };
```

### Key Points:

- One exported type per file, and the file is named after it
- Exception: a function's `XxxArgs` type stays in the function's own file
- Do not introduce a shared `Base` type to save repeating two or three fields

## Types vs Interfaces

Never use `interface`, always `type`. Enforced by ESLint.

## Function Definitions

Quick description: Arrow functions with `export const`, one object argument destructured in the parameter list, and an `XxxArgs` type named after the function. Never a bare `Args` or `Options`.

✅ DO:

```typescript
export type ResolveRootDirArgs = {
  cwd: string;
};

export const resolveRootDir = ({ cwd }: ResolveRootDirArgs) => {
  // Implementation
};
```

❌ DON'T:

```typescript
export function resolveRootDir(cwd: string): string {
  // Implementation
}

export const resolveRootDir = (args: ResolveRootDirArgs) => {
  const { cwd } = args;
};
```

## Always a Block Body with `return`

Quick description: A named function always has a block body and an explicit `return`, however short. Inline callbacks (`.map()`, `.filter()`, `.find()`) keep the concise form.

✅ DO:

```typescript
export const getCacheFilePath = ({ cacheDir, hash }: GetCacheFilePathArgs) => {
  return join(cacheDir, constants.CACHE_FILES_DIR_NAME, hash);
};
```

❌ DON'T:

```typescript
export const getCacheFilePath = ({ cacheDir, hash }: GetCacheFilePathArgs) => join(cacheDir, constants.CACHE_FILES_DIR_NAME, hash);
```

## Return Types

Let TypeScript infer return types. Write one only where inference cannot work, such as a recursive function (`findConfigs`) or a public function whose summary type is part of the API (`ferryAssets`).

## Type-only imports

Quick description: A type is imported with `import type`, never as a value.

An output's `src` folder is copied into other projects, some of which compile with `verbatimModuleSyntax`, where a type imported as a value fails (TS1484). ESLint does not check it here (no `@typescript-eslint` plugin), so check it by hand.

✅ DO: `import type { ManifestEntry } from './types/ManifestEntry.js';`

❌ DON'T: `import { ManifestEntry } from './types/ManifestEntry.js';`

## Relative imports end with `.js`

Quick description: Every relative import and re-export ends with `.js`, also for types; it points at the `.ts` file next to it. Enforced by ESLint (`no-restricted-imports`).

An output's `src` folder is copied into other projects, and in an ESM project with `moduleResolution` `node16` or `nodenext` a relative import without its extension fails (TS2835). TypeScript, tsup, vitest and jiti all find the `.ts` file behind a `.js` import, so one form works everywhere; the whole repository uses it, not only the outputs.

✅ DO: `import { placeImage } from './utils/placeImage.js';`

❌ DON'T: `import { placeImage } from './utils/placeImage';` or `'./utils/placeImage.ts'`

## Variable Declarations

Do not declare a constant that is used once; use its value inline. Declare it separately only when it is used several times, when the expression would hurt readability inline, or when the name says something the expression does not.

## Variable Naming

Never single-letter or abbreviated names, also in callbacks and `catch`: `source`, `entry`, `output`, `error`, never `s`, `e`, `o`, `err`.

## Constants

Quick description: Package constants live in the package's `src/constants.ts` under one `constants` object. Access them via `constants.NAME` — never destructure. Keys use `SCREAMING_SNAKE_CASE`.

✅ DO:

```typescript
import { constants } from '../constants.js';

const isConfig = entry.name === constants.CONFIG_NAME;
```

❌ DON'T:

```typescript
export const CONFIG_NAME = 'ferryassets.json';

const { CONFIG_NAME } = constants;
```

zod schemas never go to `constants`; they live in `src/schemas/` (see `validations.md`).

## Date, Time and Durations

Quick description: Luxon only. `DateTime` instead of `Date`, `Duration.fromObject()` instead of a number of milliseconds. Dates are stored as ISO strings (`CacheEntry.lastUsedAt`) and turned back into `DateTime` right after reading.

✅ DO:

```typescript
CACHE_ENTRY_TTL: Duration.fromObject({ days: 30 }),

if (DateTime.fromISO(entry.lastUsedAt) < DateTime.now().minus(constants.CACHE_ENTRY_TTL)) {
```

❌ DON'T:

```typescript
CACHE_ENTRY_TTL: 30 * 24 * 60 * 60 * 1000,

if (new Date(entry.lastUsedAt).getTime() < Date.now() - constants.CACHE_ENTRY_TTL) {
```

## Branching

No `switch` and no `ts-pattern` (not a dependency). Use early-return `if`s, one per case, or look the value up in an object or a `Map` keyed by it. Output types are dispatched by `type` through a map (`mergeOutputs`), because a project can add its own.

## Environment Variables

Quick description: `process.env` is read only in `libs/ferryassets/src/cli.ts` (`FERRYASSETS_CACHE_DIR`). The library never reads it; `ferryAssets()` and every helper take their configuration as arguments.

✅ DO:

```typescript
// src/cli.ts
// eslint-disable-next-line no-process-env
const cacheDir = resolveCacheDir({ rootDir, cacheDir: values['cache-dir'] ?? process.env.FERRYASSETS_CACHE_DIR });
```

❌ DON'T:

```typescript
// src/utils/resolveCacheDir.ts
const override = process.env.FERRYASSETS_CACHE_DIR;
```

## Type Safety

Never `any`. Use `unknown` and parse it with zod; anything read from disk (a config, the cache map) is parsed, never cast.

## String Concatenation

Template literals, never `+`.

## Blank Lines

A blank line before every `return` (unless it is the only statement of the block) and around every `if` block; `if` always has curly braces. A statement that spans several lines gets a blank line before and after it. Enforced by ESLint and Prettier (single quotes, print width 200, trailing commas).

## Dead Data Cleanup Upstream

When you stop reading a field, remove it from the type and from the code that produces it too. Exceptions are external contracts: the config schema (every option a `ferryassets.json` may contain), the cache map schema (a dropped field invalidates every existing cache) and the API exported from `src/index.ts`.

## Package Dependency Check

Every package a package's `src/` imports at runtime is a `dependency` in that package's `package.json`; build and test tools are `devDependencies`. A dependency added to `package.json` must be imported somewhere, and one removed must no longer be. A runtime dependency of a private package is listed in `libs/ferryassets` too, with the same range, because npm installs only what ferryassets lists.

## Tests

Quick description: Vitest, `<name>.test.ts` next to the code, top-level `test('Should …')` without `describe`, and a blank line between assertions. Tests run in a temporary directory with real images made by sharp, never against files of a real project.

✅ DO:

```typescript
test('Should take unchanged images from the cache', async () => {
  const { rootDir, cacheDir } = await createRepository();

  await ferryAssets({ rootDir, cacheDir });

  expect(await ferryAssets({ rootDir, cacheDir })).toEqual({ configs: 1, files: 2, reused: 1 });
});
```

❌ DON'T:

```typescript
describe('ferryAssets', () => {
  it('uses the cache', async () => {
    expect(first.reused).toBe(0);
    expect(second.reused).toBe(1);
  });
});
```
