import { z } from 'zod';
import { builtinOutputs } from '../builtinOutputs.js';
import { outputDefinitionSchema } from '../schemas/outputDefinitionSchema.js';
import type { OutputDefinition } from 'ferryassets/core';

export type MergeOutputsArgs = {
  outputs: OutputDefinition[];
};

// The output types of a run, keyed by `type`: the built-in ones, then the project's, which replace a
// built-in one of the same `type`. The project's are checked here too, because `ferryAssets({ outputs })`
// takes them without a project config.
export const mergeOutputs = ({ outputs }: MergeOutputsArgs) => {
  const parsed = z.array(outputDefinitionSchema).safeParse(outputs);

  if (!parsed.success) {
    throw new Error(`Invalid outputs:\n${z.prettifyError(parsed.error)}`);
  }

  const outputsByType = new Map<string, OutputDefinition>(builtinOutputs.map((output) => [output.schema.shape.type.value, output]));
  const projectTypes = new Set<string>();

  for (const output of outputs) {
    const type = output.schema.shape.type.value;

    // One of them would silently win over the other.
    if (projectTypes.has(type)) {
      throw new Error(`Two outputs have the type "${type}"; keep one of them.`);
    }

    projectTypes.add(type);
    outputsByType.set(type, output);
  }

  return outputsByType;
};
