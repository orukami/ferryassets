import type { FerryContext } from './FerryContext.js';

// What one output gets for one config: the directory of the config, its parsed settings and the run.
export type RunOutputArgs<Params> = {
  sourceDir: string;
  params: Params;
  context: FerryContext;
};
