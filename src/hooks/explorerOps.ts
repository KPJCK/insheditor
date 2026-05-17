// @review-waiver: multi-export utility module — pure tree operations that belong
// together conceptually. Splitting into one-function-per-file would produce
// artificial fragmentation with no cohesion benefit.
import { readdirSync } from 'fs'
import { join } from 'path'

export type { FileEntry } from './explorerOps.types.js'
import type { FileEntry } from './explorerOps.types.js'

export function buildTree(dir: string, depth = 0): FileEntry[] {
  try {
    const entries = readdirSync(dir, { withFileTypes: true })
      .filter(e => !e.name.startsWith('.'))
      .sort((a, b) => {
        if (a.isDirectory() && !b.isDirectory()) return -1
        if (!a.isDirectory() && b.isDirectory()) return 1
        return a.name.localeCompare(b.name)
      })

    return entries.map(e => ({
      name: e.name,
      path: join(dir, e.name),
      isDir: e.isDirectory(),
      depth,
      expanded: false,
      parentPath: dir,
    }))
  } catch {
    return []
  }
}

export function buildVisibleEntries(allEntries: FileEntry[]): FileEntry[] {
  const visible: FileEntry[] = []
  // Track paths of entries that are themselves visible — an entry is only
  // admitted if its parentPath is in this set (full ancestor chain check).
  const visiblePaths = new Set<string>()
  for (const entry of allEntries) {
    if (entry.depth === 0) {
      visible.push(entry)
      visiblePaths.add(entry.path)
      continue
    }
    if (entry.parentPath && visiblePaths.has(entry.parentPath)) {
      // Parent is visible — but only show this entry if the parent is expanded
      const parent = allEntries.find(e => e.path === entry.parentPath)
      if (parent?.expanded) {
        visible.push(entry)
        visiblePaths.add(entry.path)
      }
    }
  }
  return visible
}

export function moveSelection(current: number, delta: number, total: number): number {
  return Math.max(0, Math.min(total - 1, current + delta))
}

export function toggleExpand(
  allEntries: FileEntry[], entry: FileEntry, _cwd: string /* reserved for future path resolution */
): FileEntry[] {
  if (!entry.isDir) return allEntries
  const isExpanded = !entry.expanded

  if (isExpanded) {
    const children = buildTree(entry.path, entry.depth + 1)
    const updated = allEntries.map(e => e.path === entry.path ? { ...e, expanded: true } : e)
    const withoutOldChildren = updated.filter(
      e => e.depth <= entry.depth || !e.path.startsWith(entry.path + '/')
    )
    const insertIdx = withoutOldChildren.findIndex(e => e.path === entry.path) + 1
    return [
      ...withoutOldChildren.slice(0, insertIdx),
      ...children,
      ...withoutOldChildren.slice(insertIdx),
    ]
  }

  return allEntries
    .map(e => e.path === entry.path ? { ...e, expanded: false } : e)
    .filter(e => e.depth <= entry.depth || !e.path.startsWith(entry.path + '/'))
}
