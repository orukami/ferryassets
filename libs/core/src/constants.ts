export const constants = {
  // Committed next to the config: what every encoded output was made from and which bytes it holds, so a
  // machine whose encoder writes different bytes for the same source keeps the committed file.
  LOCK_NAME: 'ferryassets.lock.json',
  LOCK_VERSION: 1 as const,
  // Encoded files live in this folder of the cache directory, one file per hash.
  CACHE_FILES_DIR_NAME: 'files',
  // Words a Swift enum case cannot be named without backticks.
  SWIFT_KEYWORDS: [
    'associatedtype', 'as', 'break', 'case', 'catch', 'class', 'continue', 'default', 'defer', 'deinit', 'do', 'else', 'enum',
    'extension', 'fallthrough', 'false', 'fileprivate', 'for', 'func', 'guard', 'if', 'import', 'in', 'init', 'inout', 'internal',
    'is', 'let', 'nil', 'operator', 'private', 'protocol', 'public', 'repeat', 'rethrows', 'return', 'self', 'static', 'struct',
    'subscript', 'super', 'switch', 'throw', 'throws', 'true', 'try', 'typealias', 'var', 'where', 'while',
  ],
};
