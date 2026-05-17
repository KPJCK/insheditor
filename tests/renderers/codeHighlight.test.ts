import { test, expect } from 'bun:test'
import { highlightCode } from '../../src/renderers/codeHighlight'

test('returns input unchanged when no language is given', () => {
  const code = 'const x = 1'
  expect(highlightCode(code)).toBe(code)
})

test('returns input unchanged when language is empty string', () => {
  const code = 'const x = 1'
  expect(highlightCode(code, '')).toBe(code)
})

test('returns input unchanged for unknown language (catch fallback)', () => {
  const code = 'const x = 1'
  // cli-highlight throws for unknown languages — highlightCode catches and returns original
  const result = highlightCode(code, 'this-is-not-a-real-language')
  expect(result).toBe(code)
})

test('produces ANSI-decorated output for known language', () => {
  const code = 'const x = 1'
  const result = highlightCode(code, 'typescript')
  // ANSI escape sequences should be present after highlighting
  expect(result).toMatch(/\x1b\[/)
  // Result is different from input because of embedded ANSI codes
  expect(result).not.toBe(code)
})

test('handles empty code string', () => {
  expect(highlightCode('', 'typescript')).toBe('')
})

test('handles multi-line code and preserves newlines', () => {
  const code = 'const x = 1\nconst y = 2'
  const result = highlightCode(code, 'typescript')
  expect(result).toContain('\n')
  expect(result).toMatch(/\x1b\[/)
})
