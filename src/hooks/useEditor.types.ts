import type { Cursor } from './editorOps.js'

export type Snapshot = { lines: string[]; cursor: Cursor }

export type EditorAction =
  | { type: 'INSERT'; char: string }
  | { type: 'DELETE_BACK' }
  | { type: 'DELETE_FWD' }
  | { type: 'NEWLINE' }
  | { type: 'TAB' }
  | { type: 'MOVE'; dir: 'up' | 'down' | 'left' | 'right' }
  | { type: 'HOME' }
  | { type: 'END' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'PASTE'; text: string }
  | { type: 'SET_LINES'; lines: string[] }
  | { type: 'MARK_CLEAN' }
  | { type: 'ADJUST_SCROLL'; visibleRows: number }

export interface UseEditorReturn {
  lines: string[]
  cursor: Cursor
  scrollOffset: number
  isDirty: boolean
  dispatch: React.Dispatch<EditorAction>
  handleCopy: () => void
  handlePaste: () => void
}
