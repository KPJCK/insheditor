import { mocha } from '../../theme/mocha.ts'

// Applies ANSI color codes to a single JSON line for display in the Editor.
// Regex-based, intentionally simple — operates per-line not per-token.
export function highlightJsonLine(line: string): string {
  return line
    .replace(/"([^"\\]|\\.)*"/g, (match, _inner, offset) => {
      const after = line.slice(offset + match.length).trimStart()
      if (after.startsWith(':')) {
        return `\x1b[38;2;137;180;250m${match}\x1b[0m` // blue — key
      }
      return `\x1b[38;2;166;227;161m${match}\x1b[0m` // green — string value
    })
    .replace(/(?<!["\w])-?\d+(\.\d+)?([eE][+-]?\d+)?(?!["\w])/g,
      match => `\x1b[38;2;250;179;135m${match}\x1b[0m`) // peach — numbers
    .replace(/\b(true|false|null)\b/g,
      match => `\x1b[38;2;203;166;247m${match}\x1b[0m`) // mauve — booleans/null
    .replace(/[{}\[\],]/g,
      match => `\x1b[38;2;186;194;222m${match}\x1b[0m`) // subtext1 — structural
}
