import { test, expect } from 'bun:test'
import { gradient } from '../../src/theme/gradient'

test('empty string returns empty string', () => {
  expect(gradient('', '#cba6f7', '#89b4fa')).toBe('')
})

test('single char uses fromHex RGB', () => {
  const result = gradient('A', '#ff0000', '#0000ff')
  expect(result).toContain('\x1b[38;2;255;0;0m')
  expect(result).toContain('A')
  expect(result).toContain('\x1b[0m')
})

test('two chars: first uses fromHex, last uses toHex', () => {
  const result = gradient('AB', '#ff0000', '#0000ff')
  expect(result).toContain('\x1b[38;2;255;0;0m')
  expect(result).toContain('\x1b[38;2;0;0;255m')
})

test('middle chars are interpolated', () => {
  const result = gradient('ABC', '#000000', '#ffffff')
  expect(result).toContain('\x1b[38;2;128;128;128m')
})
