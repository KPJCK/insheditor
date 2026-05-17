import { test, expect } from 'bun:test'
import { buildVisibleEntries, moveSelection, type FileEntry } from '../../src/hooks/explorerOps'

const tree: FileEntry[] = [
  { name: 'src', path: '/p/src', isDir: true, depth: 0, expanded: false },
  { name: 'index.ts', path: '/p/src/index.ts', isDir: false, depth: 1, parentPath: '/p/src' },
  { name: 'README.md', path: '/p/README.md', isDir: false, depth: 0 },
]

test('buildVisibleEntries hides children of collapsed folders', () => {
  const visible = buildVisibleEntries(tree)
  expect(visible.map(e => e.name)).toEqual(['src', 'README.md'])
})

test('buildVisibleEntries shows children of expanded folders', () => {
  const expanded = tree.map(e => e.name === 'src' ? { ...e, expanded: true } : e)
  const visible = buildVisibleEntries(expanded)
  expect(visible.map(e => e.name)).toEqual(['src', 'index.ts', 'README.md'])
})

test('moveSelection clamps at 0', () => {
  expect(moveSelection(0, -1, 3)).toBe(0)
})

test('moveSelection clamps at max', () => {
  expect(moveSelection(2, 1, 3)).toBe(2)
})

test('moveSelection moves forward', () => {
  expect(moveSelection(1, 1, 3)).toBe(2)
})
