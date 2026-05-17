const ANSI_RE = /\x1b\[[0-9;]*m/g

export function visibleLength(str: string): number {
  return str.replace(ANSI_RE, '').length
}

export function effectiveRows(str: string, width: number): number {
  const len = visibleLength(str)
  return Math.max(1, Math.ceil(len / Math.max(1, width)))
}
