export type ToSnakeCaseArgs = {
  value: string;
};

// An Android resource name: lowercase, every run of characters outside `[a-z0-9]` becomes one `_`, and a
// name that starts with a digit gets a leading `_`, because Android does not allow a digit first.
export const toSnakeCase = ({ value }: ToSnakeCaseArgs) => {
  const snake = value.toLowerCase().replace(/[^a-z0-9]+/g, '_');

  return /^[0-9]/.test(snake) ? `_${snake}` : snake;
};
