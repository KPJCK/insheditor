// NOTE: Both regexes use the `g` flag. The `g` flag maintains lastIndex state
// between calls on the same regex object — safe for .replace() (which always
// resets lastIndex) but will silently produce every-other-match bugs if used
// with .test() or .exec(). Always use these via .replace(), never .test()/.exec().
const HEX_RE = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g
const RGB_RE = /\brgba?\(\s*(-?\d{1,3})\s*,\s*(-?\d{1,3})\s*,\s*(-?\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)/g

function hexToRgb(hex: string): [number, number, number] | null {
  if (hex.length === 3) {
    return [
      parseInt(hex[0]! + hex[0]!, 16),
      parseInt(hex[1]! + hex[1]!, 16),
      parseInt(hex[2]! + hex[2]!, 16),
    ]
  }
  if (hex.length === 6 || hex.length === 8) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ]
  }
  return null
}

function clamp255(n: number): number {
  return Math.max(0, Math.min(255, n))
}

/**
 * Wraps any color literal (#hex, rgb(), rgba()) inside `text` with an
 * ANSI 24-bit foreground escape matching the parsed color, then resets
 * with `\x1b[39m` (foreground-only reset, preserves bold/italic/bg).
 */
export function colorizeColorCodes(text: string): string {
  return text
    .replace(HEX_RE, (match, hex) => {
      const rgb = hexToRgb(hex)
      if (!rgb) return match
      const [r, g, b] = rgb
      return `\x1b[38;2;${r};${g};${b}m${match}\x1b[39m`
    })
    .replace(RGB_RE, (match, r, g, b) => {
      const rn = clamp255(parseInt(r, 10))
      const gn = clamp255(parseInt(g, 10))
      const bn = clamp255(parseInt(b, 10))
      return `\x1b[38;2;${rn};${gn};${bn}m${match}\x1b[39m`
    })
}
