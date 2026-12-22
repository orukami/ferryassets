import { androidResOutput } from '@ferryassets/output-android-res';
import { avifOutput } from '@ferryassets/output-avif';
import { copyOutput } from '@ferryassets/output-copy';
import { iosBundleOutput } from '@ferryassets/output-ios-bundle';
import { iosCatalogOutput } from '@ferryassets/output-ios-catalog';
import { manifestTsOutput } from '@ferryassets/output-manifest-ts';
import { createConfigSchema } from '../utils/createConfigSchema.js';

// One `ferryassets.json` with the built-in output types, typed per output, so `Config` and `schema.json`
// describe every option. Every relative path is resolved from the config's own directory unless the output
// says otherwise.
export const configSchema = createConfigSchema({ schemas: [androidResOutput.schema, avifOutput.schema, copyOutput.schema, iosBundleOutput.schema, iosCatalogOutput.schema, manifestTsOutput.schema] });
