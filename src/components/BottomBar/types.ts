export interface BottomBarProps {
  focus: 'editor' | 'explorer'
  explorerOpen: boolean
  isDirty: boolean
  quitPending: boolean
}
