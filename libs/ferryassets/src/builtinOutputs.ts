import { androidResOutput } from '@ferryassets/output-android-res';
import { avifOutput } from '@ferryassets/output-avif';
import { copyOutput } from '@ferryassets/output-copy';
import { iosBundleOutput } from '@ferryassets/output-ios-bundle';
import { iosCatalogOutput } from '@ferryassets/output-ios-catalog';

// The output types every run knows. A project config may replace one of them by defining the same `type`.
export const builtinOutputs = [androidResOutput, avifOutput, copyOutput, iosBundleOutput, iosCatalogOutput];
