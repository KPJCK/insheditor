import type React from 'react'
import type { Cursor } from '../../hooks/editorOps.js'
import type { EditorAction } from '../../hooks/useEditor.types.js'
import type { FileType } from '../../hooks/useFile.types.js'

export interface EditorProps {
  lines: string[]
  cursor: Cursor
  scrollOffset: number
  isDirty: boolean
  dispatch: React.Dispatch<EditorAction>
  handleCopy: () => void
  handlePaste: () => void
  isActive: boolean
  fileType: FileType
  visibleRows: number
  onSave: () => void
  onQuit: () => void
  onToggleExplorer: () => void
  onToggleFocusMode: () => void
  onNextPanel: () => void
  focusMode: boolean
}
