import { test, expect } from 'bun:test'
import { buildVisibleEntries, moveSelection, toggleExpand, type FileEntry } from '../../src/hooks/explorerOps'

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

test('buildVisibleEntries two levels deep — only shows grandchildren when both ancestors expanded', () => {
  const deepTree: FileEntry[] = [
    { name: 'src', path: '/p/src', isDir: true, depth: 0, expanded: true },
    { name: 'hooks', path: '/p/src/hooks', isDir: true, depth: 1, parentPath: '/p/src', expanded: false },
    { name: 'useEditor.ts', path: '/p/src/hooks/useEditor.ts', isDir: false, depth: 2, parentPath: '/p/src/hooks' },
  ]
  // hooks collapsed — useEditor.ts should not appear
  const visible = buildVisibleEntries(deepTree)
  expect(visible.map(e => e.name)).toEqual(['src', 'hooks'])
})

test('buildVisibleEntries two levels deep — grandchildren visible when both ancestors expanded', () => {
  const deepTree: FileEntry[] = [
    { name: 'src', path: '/p/src', isDir: true, depth: 0, expanded: true },
    { name: 'hooks', path: '/p/src/hooks', isDir: true, depth: 1, parentPath: '/p/src', expanded: true },
    { name: 'useEditor.ts', path: '/p/src/hooks/useEditor.ts', isDir: false, depth: 2, parentPath: '/p/src/hooks' },
  ]
  const visible = buildVisibleEntries(deepTree)
  expect(visible.map(e => e.name)).toEqual(['src', 'hooks', 'useEditor.ts'])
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

// toggleExpand tests use a flat tree fixture (no real FS reads needed
// since toggleExpand calls buildTree internally — we test with a dir entry
// whose children are pre-seeded in the array so no disk I/O is required
// when the entry is already "expanded" and we're collapsing it)

const flatTree: FileEntry[] = [
  { name: 'src', path: '/p/src', isDir: true, depth: 0, expanded: true },
  { name: 'index.ts', path: '/p/src/index.ts', isDir: false, depth: 1, parentPath: '/p/src' },
  { name: 'README.md', path: '/p/README.md', isDir: false, depth: 0 },
]

test('toggleExpand collapses an expanded folder and removes its children', () => {
  const srcEntry = flatTree[0]!
  const result = toggleExpand(flatTree, srcEntry, '/p')
  const names = result.map(e => e.name)
  expect(names).not.toContain('index.ts')
  expect(names).toContain('src')
  expect(names).toContain('README.md')
  const srcResult = result.find(e => e.name === 'src')
  expect(srcResult?.expanded).toBe(false)
})

test('toggleExpand on a file entry returns entries unchanged', () => {
  const fileEntry = flatTree[1]!
  const result = toggleExpand(flatTree, fileEntry, '/p')
  expect(result).toEqual(flatTree)
})

test('buildVisibleEntries: collapsed root hides descendant even if intermediate is expanded', () => {
  const tree = [
    { name: 'src',   path: '/p/src',            isDir: true,  depth: 0,                    expanded: false },
    { name: 'hooks', path: '/p/src/hooks',       isDir: true,  depth: 1, parentPath: '/p/src', expanded: true },
    { name: 'x.ts',  path: '/p/src/hooks/x.ts', isDir: false, depth: 2, parentPath: '/p/src/hooks' },
  ]
  expect(buildVisibleEntries(tree).map(e => e.name)).toEqual(['src'])
})

test('toggleExpand re-expanding does not duplicate children', () => {
  // Start with collapsed src (no children in list)
  const collapsed: FileEntry[] = [
    { name: 'src', path: '/p/src', isDir: true, depth: 0, expanded: false },
    { name: 'README.md', path: '/p/README.md', isDir: false, depth: 0 },
  ]
  const srcEntry = collapsed[0]!
  // First expand — buildTree will try to read /p/src from disk (will return [])
  // so we verify no stale children remain
  const expanded = toggleExpand(collapsed, srcEntry, '/p')
  // Collapse it again
  const srcExpanded = expanded.find(e => e.name === 'src')!
  const recollapsed = toggleExpand(expanded, srcExpanded, '/p')
  const srcCount = recollapsed.filter(e => e.name === 'src').length
  expect(srcCount).toBe(1)
})
