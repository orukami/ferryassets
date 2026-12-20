import { z } from 'zod';

export const copyOutputSchema = z.strictObject({
  type: z.literal('copy'),
  files: z
    .record(
      z.string(),
      z.strictObject({
        to: z.array(z.string()).describe('Target paths: relative to the repository root, or absolute into another repository.'),
        usage: z.array(z.string()).optional().describe('Documentation only: places the file is used that no path can express.'),
      }),
    )
    .describe('Files of the config directory copied as they are, keyed by file name.'),
});
