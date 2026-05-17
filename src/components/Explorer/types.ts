import type { UseExplorerReturn } from '../../hooks/useExplorer.types.js'

export interface ExplorerProps extends UseExplorerReturn {
  isActive: boolean
  activeFilePath: string | null
  onOpenFile: (path: string) => void
  onDeleteFile: (path: string) => void
  onSwitchFocus: () => void
  onResizeExplorer: (delta: number) => void
}
