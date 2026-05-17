import type { FileType } from '../../hooks/useFile.types.js'

export interface PreviewProps {
  content: string
  fileType: FileType
  filePath: string | null
  isActive: boolean
  scrollOffset: number
  onScrollPreview?: (delta: number) => void
  visibleRows: number
  onNextPanel: () => void
  availableWidth: number
}
