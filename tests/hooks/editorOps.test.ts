import { test, expect } from 'bun:test'
import {
  insertChar, deleteBackward, deleteForward,
  insertNewline, moveCursor, moveToLineStart, moveToLineEnd,
} from '../../src/hooks/editorOps'

// insertChar
test('insertChar inserts at cursor position', () => {
  const { lines, cursor } = insertChar(['hello'], { row: 0, col: 2 }, 'X')
  expect(lines[0]).toBe('heXllo')
  expect(cursor).toEqual({ row: 0, col: 3 })
})

test('insertChar at end of line appends', () => {
  const { lines, cursor } = insertChar(['hi'], { row: 0, col: 2 }, '!')
  expect(lines[0]).toBe('hi!')
  expect(cursor).toEqual({ row: 0, col: 3 })
})

// deleteBackward
test('deleteBackward removes char before cursor', () => {
  const { lines, cursor } = deleteBackward(['hello'], { row: 0, col: 3 })
  expect(lines[0]).toBe('helo')
  expect(cursor).toEqual({ row: 0, col: 2 })
})

test('deleteBackward at col 0 merges with previous line', () => {
  const { lines, cursor } = deleteBackward(['hello', 'world'], { row: 1, col: 0 })
  expect(lines).toEqual(['helloworld'])
  expect(cursor).toEqual({ row: 0, col: 5 })
})

test('deleteBackward does nothing at row 0 col 0', () => {
  const { lines, cursor } = deleteBackward(['hello'], { row: 0, col: 0 })
  expect(lines).toEqual(['hello'])
  expect(cursor).toEqual({ row: 0, col: 0 })
})

// deleteForward
test('deleteForward removes char at cursor', () => {
  const { lines, cursor } = deleteForward(['hello'], { row: 0, col: 1 })
  expect(lines[0]).toBe('hllo')
  expect(cursor).toEqual({ row: 0, col: 1 })
})

test('deleteForward at end of line merges next line', () => {
  const { lines, cursor } = deleteForward(['hello', 'world'], { row: 0, col: 5 })
  expect(lines).toEqual(['helloworld'])
  expect(cursor).toEqual({ row: 0, col: 5 })
})

// insertNewline
test('insertNewline splits line at cursor', () => {
  const { lines, cursor } = insertNewline(['hello world'], { row: 0, col: 5 })
  expect(lines).toEqual(['hello', ' world'])
  expect(cursor).toEqual({ row: 1, col: 0 })
})

// moveCursor
test('moveCursor right moves col forward', () => {
  const result = moveCursor(['hello'], { row: 0, col: 2 }, 'right')
  expect(result).toEqual({ row: 0, col: 3 })
})

test('moveCursor right at end of line wraps to next row', () => {
  const result = moveCursor(['hello', 'world'], { row: 0, col: 5 }, 'right')
  expect(result).toEqual({ row: 1, col: 0 })
})

test('moveCursor left moves col back', () => {
  const result = moveCursor(['hello'], { row: 0, col: 3 }, 'left')
  expect(result).toEqual({ row: 0, col: 2 })
})

test('moveCursor left at col 0 wraps to previous row end', () => {
  const result = moveCursor(['hello', 'world'], { row: 1, col: 0 }, 'left')
  expect(result).toEqual({ row: 0, col: 5 })
})

test('moveCursor up moves row up, clamps col', () => {
  const result = moveCursor(['hi', 'hello world'], { row: 1, col: 8 }, 'up')
  expect(result).toEqual({ row: 0, col: 2 })
})

test('moveCursor down moves row down, clamps col', () => {
  const result = moveCursor(['hello world', 'hi'], { row: 0, col: 8 }, 'down')
  expect(result).toEqual({ row: 1, col: 2 })
})

test('moveCursor does not go before first row', () => {
  const result = moveCursor(['hello'], { row: 0, col: 2 }, 'up')
  expect(result).toEqual({ row: 0, col: 2 })
})

test('moveCursor does not go past last row', () => {
  const result = moveCursor(['hello'], { row: 0, col: 2 }, 'down')
  expect(result).toEqual({ row: 0, col: 2 })
})

// moveToLineStart / moveToLineEnd
test('moveToLineStart returns col 0', () => {
  expect(moveToLineStart({ row: 0, col: 4 })).toEqual({ row: 0, col: 0 })
})

test('moveToLineEnd returns col at line length', () => {
  expect(moveToLineEnd(['hello'], { row: 0, col: 2 })).toEqual({ row: 0, col: 5 })
})
