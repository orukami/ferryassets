// The files of the ferryassets that is running, so `ferryassets.config.ts` and the outputs it imports get
// this copy of `ferryassets` and `ferryassets/core`, not another version installed in the project, and work
// when the project has none at its root (`npx ferryassets`, a monorepo where only one app depends on it).
// Empty when run from the sources of this repository before a build, where nothing can be resolved yet.
// The return type is written out: inferred, the empty branch would not fit jiti's `alias`.
export const resolveOwnModules = (): Record<string, string> => {
  try {
    // The longer name first: an alias also matches what starts with it.
    return { 'ferryassets/core': require.resolve('ferryassets/core'), ferryassets: require.resolve('ferryassets') };
  } catch {
    return {};
  }
};
