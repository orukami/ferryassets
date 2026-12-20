import { defineConfig } from 'tsup';

// One CommonJS build of the package. The private packages (core and every output type) are bundled in, so
// npm users install only ferryassets. `ferryassets/core` stays an import of this package's own `./core` entry,
// so a run and an output copied into a project share one copy of it.
export default defineConfig({
  entry: { index: 'src/index.ts', cli: 'src/cli.ts', core: '../core/src/index.ts' },
  format: ['cjs'],
  target: 'node20',
  platform: 'node',
  // tsup sets its own `baseUrl` for the declaration build, which TypeScript 6 reports as deprecated and which
  // `paths` are then resolved from, so both are set here from this folder.
  dts: {
    entry: { index: 'src/index.ts', core: '../core/src/index.ts' },
    compilerOptions: { ignoreDeprecations: '6.0', baseUrl: '.', paths: { 'ferryassets/core': ['../core/src/index.ts'] } },
  },
  external: ['ferryassets/core'],
  noExternal: [/^@ferryassets\//],
  tsconfig: '../../tsconfig.json',
  clean: true,
});
