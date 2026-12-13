import { readFileSync } from 'fs';
import { dirname, relative } from 'path';
import { match } from 'ts-pattern';
import { z } from 'zod';
import { writeLock } from './writeLock';
import { runAndroidResOutput } from '../outputs/runAndroidResOutput';
import { runAvifOutput } from '../outputs/runAvifOutput';
import { runCopyOutput } from '../outputs/runCopyOutput';
import { runIosBundleOutput } from '../outputs/runIosBundleOutput';
import { runIosCatalogOutput } from '../outputs/runIosCatalogOutput';
import { configSchema } from '../schemas/configSchema';
import { FerryContext } from '../types/FerryContext';
import { OutputResult } from '../types/OutputResult';

export type ProcessConfigArgs = {
  configPath: string;
  context: FerryContext;
};

// Runs the outputs a config lists, in the order they are written, then records what they placed in the lock.
export const processConfig = async ({ configPath, context }: ProcessConfigArgs) => {
  const sourceDir = dirname(configPath);
  const parsed = configSchema.safeParse(JSON.parse(readFileSync(configPath, 'utf8')));

  if (!parsed.success) {
    throw new Error(`Invalid ${relative(context.rootDir, configPath)}:\n${z.prettifyError(parsed.error)}`);
  }

  const results: OutputResult[] = [];

  console.info(relative(context.rootDir, sourceDir) || '.');

  for (const output of parsed.data.outputs) {
    results.push(
      ...(await match(output)
        .with({ type: 'android-res' }, (params) => runAndroidResOutput({ sourceDir, params, context }))
        .with({ type: 'avif' }, (params) => runAvifOutput({ sourceDir, params, context }))
        .with({ type: 'copy' }, (params) => runCopyOutput({ sourceDir, params, context }))
        .with({ type: 'ios-bundle' }, (params) => runIosBundleOutput({ sourceDir, params, context }))
        .with({ type: 'ios-catalog' }, (params) => runIosCatalogOutput({ sourceDir, params, context }))
        .exhaustive()),
    );
  }

  writeLock({ sourceDir, results });

  return results;
};
