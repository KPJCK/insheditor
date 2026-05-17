export type Cursor = { row: number; col: number }

export function insertChar(
  lines: string[], cursor: Cursor, char: string
): { lines: string[]; cursor: Cursor } {
  const next = lines.map((l, i) =>
    i === cursor.row
      ? l.slice(0, cursor.col) + char + l.slice(cursor.col)
      : l
  )
  return { lines: next, cursor: { row: cursor.row, col: cursor.col + 1 } }
}

export function deleteBackward(
  lines: string[], cursor: Cursor
): { lines: string[]; cursor: Cursor } {
  if (cursor.col > 0) {
    const next = lines.map((l, i) =>
      i === cursor.row ? l.slice(0, cursor.col - 1) + l.slice(cursor.col) : l
    )
    return { lines: next, cursor: { row: cursor.row, col: cursor.col - 1 } }
  }
  if (cursor.row === 0) return { lines, cursor }
  const prevLine = lines[cursor.row - 1]!
  const currLine = lines[cursor.row]!
  const merged = prevLine + currLine
  const next = [
    ...lines.slice(0, cursor.row - 1),
    merged,
    ...lines.slice(cursor.row + 1),
  ]
  return { lines: next, cursor: { row: cursor.row - 1, col: prevLine.length } }
}

export function deleteForward(
  lines: string[], cursor: Cursor
): { lines: string[]; cursor: Cursor } {
  const line = lines[cursor.row]!
  if (cursor.col < line.length) {
    const next = lines.map((l, i) =>
      i === cursor.row ? l.slice(0, cursor.col) + l.slice(cursor.col + 1) : l
    )
    return { lines: next, cursor }
  }
  if (cursor.row === lines.length - 1) return { lines, cursor }
  const merged = line + lines[cursor.row + 1]!
  const next = [
    ...lines.slice(0, cursor.row),
    merged,
    ...lines.slice(cursor.row + 2),
  ]
  return { lines: next, cursor }
}

export function insertNewline(
  lines: string[], cursor: Cursor
): { lines: string[]; cursor: Cursor } {
  const line = lines[cursor.row]!
  const before = line.slice(0, cursor.col)
  const after = line.slice(cursor.col)
  const next = [
    ...lines.slice(0, cursor.row),
    before,
    after,
    ...lines.slice(cursor.row + 1),
  ]
  return { lines: next, cursor: { row: cursor.row + 1, col: 0 } }
}

export function moveCursor(
  lines: string[], cursor: Cursor, dir: 'up' | 'down' | 'left' | 'right'
): Cursor {
  const { row, col } = cursor
  const lineLen = (r: number) => lines[r]?.length ?? 0

  if (dir === 'right') {
    if (col < lineLen(row)) return { row, col: col + 1 }
    if (row < lines.length - 1) return { row: row + 1, col: 0 }
    return cursor
  }
  if (dir === 'left') {
    if (col > 0) return { row, col: col - 1 }
    if (row > 0) return { row: row - 1, col: lineLen(row - 1) }
    return cursor
  }
  if (dir === 'up') {
    if (row === 0) return cursor
    return { row: row - 1, col: Math.min(col, lineLen(row - 1)) }
  }
  // down
  if (row === lines.length - 1) return cursor
  return { row: row + 1, col: Math.min(col, lineLen(row + 1)) }
}

export function moveToLineStart(cursor: Cursor): Cursor {
  return { row: cursor.row, col: 0 }
}

export function moveToLineEnd(lines: string[], cursor: Cursor): Cursor {
  return { row: cursor.row, col: lines[cursor.row]?.length ?? 0 }
}
