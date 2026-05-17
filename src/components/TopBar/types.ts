import type { Cursor } from '../../hooks/editorOps.js'

export interface TopBarProps {
  filePath: string | null
  isDirty: boolean
  cursor: Cursor
  termWidth: number
}
