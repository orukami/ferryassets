import { writeLock } from 'ferryassets/core';
import { dirname, relative } from 'path';
import { z } from 'zod';
import { createConfigSchema } from './createConfigSchema.js';
import { executeOutput } from './executeOutput.js';
import { readConfigFile } from './readConfigFile.js';
import type { FerryContext, OutputDefinition, OutputResult } from 'ferryassets/core';

export type ProcessConfigArgs = {
  configPath: string;
  context: FerryContext;
  outputsByType: Map<string, OutputDefinition>;
};

// Runs the outputs a config lists, in the order they are written, then records what they placed in the lock.
export const processConfig = async ({ configPath, context, outputsByType }: ProcessConfigArgs) => {
  const sourceDir = dirname(configPath);
  const configName = relative(context.rootDir, configPath);
  const [firstSchema, ...otherSchemas] = [...outputsByType.values()].map((output) => output.schema);

  // Async, because a schema of the project may check a value asynchronously.
  const parsed = await createConfigSchema({ schemas: [firstSchema, ...otherSchemas] }).safeParseAsync(readConfigFile({ configPath, rootDir: context.rootDir }));

  if (!parsed.success) {
    throw new Error(`Invalid ${configName}:\n${z.prettifyError(parsed.error)}`);
  }

  const results: OutputResult[] = [];

  console.info(relative(context.rootDir, sourceDir) || '.');

  for (const params of parsed.data.outputs) {
    const output = outputsByType.get(params.type);

    // The schema accepted the type, so its output is always there.
    if (output) {
      results.push(...(await executeOutput({ output, params, sourceDir, configName, context })));
    }
  }

  writeLock({ sourceDir, results });

  return results;
};
