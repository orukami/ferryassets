import { constants } from '../constants.js';

export type ToSwiftCaseNameArgs = {
  key: string;
};

// Turns a file name without the extension into a Swift enum case: `create-chat-1` → `createChat1`. A name
// that starts with a digit gets a leading `_`, and a Swift keyword is wrapped in backticks.
export const toSwiftCaseName = ({ key }: ToSwiftCaseNameArgs) => {
  const words = key.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const caseName = words
    .map((word, index) => {
      return index === 0 ? word.charAt(0).toLowerCase() + word.slice(1) : word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join('');

  if (!caseName) {
    return null;
  }

  if (/^\d/.test(caseName)) {
    return `_${caseName}`;
  }

  return constants.SWIFT_KEYWORDS.includes(caseName) ? `\`${caseName}\`` : caseName;
};
