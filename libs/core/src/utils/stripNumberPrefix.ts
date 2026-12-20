export type StripNumberPrefixArgs = {
  name: string;
};

// Drops a leading `12-` or `2026-01-31-` from a file name without the extension.
export const stripNumberPrefix = ({ name }: StripNumberPrefixArgs) => {
  return name.replace(/^(\d{4}-\d{2}-\d{2}|\d+)-/, '');
};
