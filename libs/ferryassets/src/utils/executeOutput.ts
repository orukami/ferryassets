import { outputResultSchema } from 'ferryassets/core';
import { z } from 'zod';
import { builtinOutputs } from '../builtinOutputs.js';
import { constants } from '../constants.js';
import type { FerryContext, OutputDefinition, OutputSchema } from 'ferryassets/core';

export type ExecuteOutputArgs = {
  output: OutputDefinition;
  params: z.output<OutputSchema>;
  sourceDir: string;
  configName: string;
  context: FerryContext;
};

// Runs one output of a config. An output may be code of the project, so whatever it throws is reported with
// the config and the type, and whatever it returns is checked before it reaches the shared cache map.
export const executeOutput = async ({ output, params, sourceDir, configName, context }: ExecuteOutputArgs) => {
  const result: unknown = await Promise.resolve()
    .then(() =>
      output.run({
        sourceDir,
        params,
        context: { ...context, cacheNamespace: builtinOutputs.some((builtinOutput) => builtinOutput === output) ? '' : constants.PROJECT_CACHE_NAMESPACE },
      }),
    )
    .catch((error: unknown) => {
      throw new Error(`${configName} — the ${params.type} output failed: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    });

  const parsed = z.array(outputResultSchema).safeParse(result);

  if (!parsed.success) {
    throw new Error(`${configName} — the ${params.type} output returned an invalid result:\n${z.prettifyError(parsed.error)}`);
  }

  return parsed.data;
};
