import { test, expect } from 'bun:test'
import { colorizeColorCodes } from '../../src/utils/colorize'

test('colorizes 6-char hex', () => {
  const out = colorizeColorCodes('color is #ff0000 here')
  expect(out).toContain('\x1b[38;2;255;0;0m')
  expect(out).toContain('#ff0000')
})

test('colorizes 3-char hex (expanded)', () => {
  const out = colorizeColorCodes('#f00')
  expect(out).toContain('\x1b[38;2;255;0;0m')
})

test('colorizes 8-char hex (alpha ignored)', () => {
  const out = colorizeColorCodes('#ff0000aa')
  expect(out).toContain('\x1b[38;2;255;0;0m')
})

test('colorizes rgb()', () => {
  const out = colorizeColorCodes('background: rgb(0, 200, 80)')
  expect(out).toContain('\x1b[38;2;0;200;80m')
  expect(out).toContain('rgb(0, 200, 80)')
})

test('colorizes rgba()', () => {
  const out = colorizeColorCodes('rgba(255, 100, 0, 0.5)')
  expect(out).toContain('\x1b[38;2;255;100;0m')
})

test('clamps rgb values to 0-255', () => {
  const out = colorizeColorCodes('rgb(300, -10, 999)')
  expect(out).toContain('\x1b[38;2;255;0;255m')
})

test('uses \\x1b[39m reset (preserves bg/bold)', () => {
  const out = colorizeColorCodes('#ff0000')
  expect(out).toContain('\x1b[39m')
  expect(out).not.toContain('\x1b[0m')
})

test('leaves non-color text alone', () => {
  expect(colorizeColorCodes('hello world')).toBe('hello world')
})
