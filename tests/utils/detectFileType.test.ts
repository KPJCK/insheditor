import { test, expect } from 'bun:test'
import detectFileType from '../../src/utils/detectFileType'

test('detects .md as markdown', () => expect(detectFileType('README.md')).toBe('markdown'))
test('detects .markdown as markdown', () => expect(detectFileType('notes.markdown')).toBe('markdown'))
test('detects .json as json', () => expect(detectFileType('package.json')).toBe('json'))
test('detects .JSON as json (case-insensitive)', () => expect(detectFileType('data.JSON')).toBe('json'))
test('returns unknown for .ts', () => expect(detectFileType('index.ts')).toBe('unknown'))
test('returns unknown for no extension', () => expect(detectFileType('Makefile')).toBe('unknown'))
