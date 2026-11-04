# Validation Guidelines

## Where Schemas Live

- One zod schema per file in `src/schemas/`, named `<name>Schema.ts`; its type lives in `src/types/<Name>.ts` as `z.infer<typeof nameSchema>` (or `z.input` where the type describes what a user writes, like `Config`).
- Anything read from disk is parsed with zod, never cast: the config with `safeParse` and an error naming the file (`processConfig`), the cache map with a fallback to an empty map (`readCacheMap`).

## The config schema is the public contract

- `configSchema` is a `discriminatedUnion` on `type` over one schema per output type. A new output type adds its schema there; `match(...).exhaustive()` in `processConfig` then fails to compile until it is handled.
- Every option a user writes gets a `.describe()` with one sentence: `pnpm build` turns the schema into `schema.json`, and the descriptions are what editors show.
- Defaults belong in the schema (`.default(80)`), never in the output code, so `schema.json` shows them too.
- Renaming or removing an option, or changing what it means, is a breaking change (`minor` below 1.0).

## Enums

Use `z.enum([...])` or `z.literal()` and derive the type from the schema. Never write the union by hand next to the schema.
