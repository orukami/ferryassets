import { z } from 'zod';

// Two forms in one object: `files` lists each file with its targets, `to` copies a whole folder. Both stay
// optional in the schema (an output schema is one object, see `OutputSchema`), and the refinement makes a
// config use exactly one of them.
export const copyOutputSchema = z
  .strictObject({
    type: z.literal('copy'),
    files: z
      .record(
        z.string(),
        z.strictObject({
          to: z.array(z.string()).describe('Target paths: relative to the repository root, or absolute into another repository.'),
          usage: z.array(z.string()).optional().describe('Documentation only: places the file is used that no path can express.'),
        }),
      )
      .optional()
      .describe('Files of the config directory copied as they are, keyed by file name. Use either `files` or `to`.'),
    to: z
      .string()
      .optional()
      .describe(
        'Folder every file directly in the config directory is copied to: relative to the repository root, or absolute into another repository. A file whose source is gone is removed from it on the next run. Use either `files` or `to`.',
      ),
    include: z
      .array(z.string())
      .nonempty()
      .optional()
      .describe('With `to`: glob patterns of the file names to copy, e.g. `*.png`. Omit to copy every file except dotfiles and the ferryassets files.'),
    exclude: z.array(z.string()).nonempty().optional().describe('With `to`: glob patterns of file names to leave out, also when `include` lets them in.'),
  })
  .superRefine((params, context) => {
    if (params.files && params.to !== undefined) {
      context.addIssue({ code: 'custom', message: 'copy — use either `files` or `to`, not both' });
    }

    if (!params.files && params.to === undefined) {
      context.addIssue({ code: 'custom', message: 'copy — set `files` (single files) or `to` (a whole folder)' });
    }

    if (params.files && (params.include || params.exclude)) {
      context.addIssue({ code: 'custom', message: 'copy — `include` and `exclude` work only with `to`' });
    }
  });
