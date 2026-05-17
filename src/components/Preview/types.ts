import type { FileType } from '../../hooks/useFile.types.js'

export interface PreviewProps {
  content: string
  fileType: FileType
  filePath: string | null
  isActive: boolean
  scrollOffset: number
  focusMode: boolean
  onScrollPreview?: (delta: number) => void
  visibleRows: number
  onToggleFocusMode: () => void
  onNextPanel: () => void
  availableWidth: number
}
