export type SwiftStringArgs = {
  value: string;
};

// Escapes text for the inside of a Swift string literal.
export const swiftString = ({ value }: SwiftStringArgs) => {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
};
