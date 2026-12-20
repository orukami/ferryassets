# Validation Guidelines

## Where Schemas Live

- One zod schema per file in the package's `src/schemas/`, named `<name>Schema.ts`; its type lives in `src/types/<Name>.ts` as `z.infer<typeof nameSchema>` (or `z.input` where the type describes what a user writes, like `Config`).
- Anything read from disk is parsed with zod, never cast: the config with `safeParse` and an error naming the file (`processConfig`), the cache map with a fallback to an empty map (`readCacheMap`).

## The config schema is the public contract

- `configSchema` (`libs/ferryassets`) is `createConfigSchema` over the schemas of the built-in output types, a `discriminatedUnion` on `type`; it types `Config` and `schema.json`. A run builds the same union from the built-in and the project's output types and dispatches by `type`.
- The project config (`ferryassets.config.ts`) is code, but its default export is still parsed (`projectConfigSchema`), with an error naming the file. Its output definitions are recognised by shape, never by `instanceof`, because they may come from another copy of zod; the shape check (`outputDefinitionSchema`) requires zod 4 and a `type` that is one string literal.
- Every option a user writes gets a `.describe()` with one sentence: `pnpm build` turns the schema into `schema.json`, and the descriptions are what editors show.
- Every object a user writes is a `z.strictObject` (the config, every output schema and the objects nested in them, the project config), so an unknown or misspelled key fails the run and `schema.json` gets `additionalProperties: false`. Files ferryassets writes itself (the cache map, the lock) stay `z.object`.
- Defaults belong in the schema (`.default(80)`), never in the output code, so `schema.json` shows them too.
- Renaming or removing an option, or changing what it means, is a breaking change (`major`).
- A schema of the project is parsed with `safeParseAsync`, because it may check a value asynchronously.

## Enums

Use `z.enum([...])` or `z.literal()` and derive the type from the schema. Never write the union by hand next to the schema.
