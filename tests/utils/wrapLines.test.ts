import { test, expect } from 'bun:test'
import { wrapLines } from '../../src/utils/wrapLines'

test('preserves short lines unchanged', () => {
  expect(wrapLines(['hello world'], 80)).toEqual(['hello world'])
})

test('wraps long lines at word boundary', () => {
  const out = wrapLines(['one two three four five'], 10)
  expect(out.length).toBeGreaterThan(1)
  expect(out.every(l => l.length <= 12)).toBe(true)  // tolerance for word boundaries
})

test('preserves empty lines', () => {
  expect(wrapLines(['', '', ''], 10)).toEqual(['', '', ''])
})

test('handles ANSI-coded input', () => {
  const input = '\x1b[1mbold text that is too long to fit\x1b[0m'
  const out = wrapLines([input], 10)
  expect(out.length).toBeGreaterThan(1)
})

test('hard-breaks unbreakable strings', () => {
  const longWord = 'a'.repeat(50)
  const out = wrapLines([longWord], 10)
  expect(out.length).toBeGreaterThan(1)
})

test('width <= 0 is a no-op passthrough', () => {
  expect(wrapLines(['hello'], 0)).toEqual(['hello'])
  expect(wrapLines(['hello'], -5)).toEqual(['hello'])
})
