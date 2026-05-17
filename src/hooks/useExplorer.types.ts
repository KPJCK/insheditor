import type { FileEntry } from './explorerOps.js'

export interface UseExplorerReturn {
  allEntries: FileEntry[]
  visibleEntries: FileEntry[]
  selectedIndex: number
  explorerOpen: boolean
  explorerWidth: number
  promptMode: 'none' | 'new' | 'rename'
  promptValue: string
  explorerMode: 'navigate' | 'action'
  openExplorer: () => void
  closeExplorer: () => void
  moveUp: () => void
  moveDown: () => void
  expandOrOpen: () => { openPath?: string }
  collapse: () => void
  toggleFolder: () => void
  beginNew: () => void
  beginRename: () => void
  confirmDelete: () => void
  setPromptValue: (v: string) => void
  confirmPrompt: () => { openPath?: string }
  cancelPrompt: () => void
  resizeExplorer: (delta: number) => void
  enterActionMode: () => void
  exitActionMode: () => void
}
