import { useState, useCallback } from 'react'
import { writeFileSync, renameSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import type { FileEntry } from './explorerOps.types.js'
import { buildTree, buildVisibleEntries, moveSelection, toggleExpand } from './explorerOps.js'
import type { UseExplorerReturn } from './useExplorer.types.js'

const useExplorer = (cwd: string): UseExplorerReturn => {
  const [allEntries, setAllEntries] = useState<FileEntry[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [explorerOpen, setExplorerOpen] = useState(false)
  const [explorerWidth, setExplorerWidth] = useState(24)
  const [promptMode, setPromptMode] = useState<'none' | 'new' | 'rename'>('none')
  const [promptValue, setPromptValue] = useState('')
  const [explorerMode, setExplorerMode] = useState<'navigate' | 'action'>('navigate')

  const visibleEntries = buildVisibleEntries(allEntries)

  const openExplorer = useCallback(() => {
    const entries = buildTree(cwd)
    setAllEntries(entries)
    setSelectedIndex(0)
    setExplorerOpen(true)
  }, [cwd])

  const closeExplorer = useCallback(() => setExplorerOpen(false), [])

  const moveUp = useCallback(() => {
    setSelectedIndex(i => moveSelection(i, -1, buildVisibleEntries(allEntries).length))
  }, [allEntries])

  const moveDown = useCallback(() => {
    setSelectedIndex(i => moveSelection(i, 1, buildVisibleEntries(allEntries).length))
  }, [allEntries])

  const expandOrOpen = useCallback((): { openPath?: string } => {
    const entry = buildVisibleEntries(allEntries)[selectedIndex]
    if (!entry) return {}
    if (entry.isDir) {
      setAllEntries(e => toggleExpand(e, entry, cwd))
      return {}
    }
    return { openPath: entry.path }
  }, [allEntries, selectedIndex, cwd])

  const collapse = useCallback(() => {
    const visible = buildVisibleEntries(allEntries)
    const entry = visible[selectedIndex]
    if (!entry) return
    if (entry.isDir && entry.expanded) {
      setAllEntries(e => toggleExpand(e, entry, cwd))
    } else if (entry.depth > 0 && entry.parentPath) {
      const parentIdx = visible.findIndex(e => e.path === entry.parentPath)
      if (parentIdx >= 0) setSelectedIndex(parentIdx)
    }
  }, [allEntries, selectedIndex, cwd])

  const toggleFolder = useCallback(() => {
    const entry = buildVisibleEntries(allEntries)[selectedIndex]
    if (!entry?.isDir) return
    setAllEntries(e => toggleExpand(e, entry, cwd))
  }, [allEntries, selectedIndex, cwd])

  const beginNew = useCallback(() => {
    setPromptMode('new')
    setPromptValue('')
  }, [])

  const beginRename = useCallback(() => {
    const entry = buildVisibleEntries(allEntries)[selectedIndex]
    setPromptMode('rename')
    setPromptValue(entry?.name ?? '')
  }, [allEntries, selectedIndex])

  const confirmDelete = useCallback(() => {
    const entry = buildVisibleEntries(allEntries)[selectedIndex]
    if (!entry) return
    try {
      const result = Bun.spawnSync(['trash', entry.path])
      if (result.exitCode !== 0) throw new Error(`trash exited with code ${result.exitCode}`)
    } catch {
      try { unlinkSync(entry.path) } catch {}
    }
    setAllEntries(buildTree(cwd))
    setExplorerMode('navigate')
  }, [allEntries, selectedIndex, cwd])

  const confirmPrompt = useCallback((): { openPath?: string } => {
    const entry = buildVisibleEntries(allEntries)[selectedIndex]
    if (promptMode === 'new') {
      if (!promptValue.trim() || promptValue.includes('/')) return {}
      const dir = entry?.isDir ? entry.path : (entry?.parentPath ?? cwd)
      const newPath = join(dir, promptValue)
      writeFileSync(newPath, '', 'utf-8')
      setAllEntries(buildTree(cwd))
      setPromptMode('none')
      setExplorerMode('navigate')
      return { openPath: newPath }
    }
    if (promptMode === 'rename' && entry) {
      const newPath = join(dirname(entry.path), promptValue)
      renameSync(entry.path, newPath)
      setAllEntries(buildTree(cwd))
      setPromptMode('none')
      setExplorerMode('navigate')
    }
    return {}
  }, [allEntries, selectedIndex, promptMode, promptValue, cwd])

  const cancelPrompt = useCallback(() => {
    setPromptMode('none')
    setPromptValue('')
    setExplorerMode('navigate')
  }, [])

  const enterActionMode = useCallback(() => setExplorerMode('action'), [])
  const exitActionMode  = useCallback(() => setExplorerMode('navigate'), [])

  const resizeExplorer = useCallback((delta: number) => {
    setExplorerWidth(w => Math.max(16, Math.min(40, w + delta)))
  }, [])

  return {
    allEntries, visibleEntries, selectedIndex, explorerOpen, explorerWidth,
    promptMode, promptValue, explorerMode,
    openExplorer, closeExplorer, moveUp, moveDown, expandOrOpen, collapse,
    toggleFolder, beginNew, beginRename, confirmDelete, setPromptValue,
    confirmPrompt, cancelPrompt, resizeExplorer,
    enterActionMode, exitActionMode,
  }
}

export default useExplorer
