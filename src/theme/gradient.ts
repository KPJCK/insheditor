function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function gradient(text: string, fromHex: string, toHex: string): string {
  if (text.length === 0) return ''
  const [r1, g1, b1] = hexToRgb(fromHex)
  const [r2, g2, b2] = hexToRgb(toHex)
  return text
    .split('')
    .map((char, i) => {
      const t = text.length === 1 ? 0 : i / (text.length - 1)
      const r = Math.round(r1 + (r2 - r1) * t)
      const g = Math.round(g1 + (g2 - g1) * t)
      const b = Math.round(b1 + (b2 - b1) * t)
      return `\x1b[38;2;${r};${g};${b}m${char}\x1b[0m`
    })
    .join('')
}
