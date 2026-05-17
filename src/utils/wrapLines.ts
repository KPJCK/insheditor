import wrapAnsi from 'wrap-ansi'

/**
 * Word-wraps each input line to `width` columns, returning a flat array
 * of lines that each fit within the width. ANSI escape codes are preserved
 * across wrap points (closed at end of segment, re-opened at start of next).
 *
 * Empty input lines are preserved as empty output lines (no collapse).
 */
export function wrapLines(lines: string[], width: number): string[] {
  if (width <= 0) return lines
  const result: string[] = []
  for (const line of lines) {
    if (line === '') {
      result.push('')
      continue
    }
    const wrapped = wrapAnsi(line, width, { hard: true, wordWrap: true, trim: false })
    for (const segment of wrapped.split('\n')) {
      result.push(segment)
    }
  }
  return result
}
