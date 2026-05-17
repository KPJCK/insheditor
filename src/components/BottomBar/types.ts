export interface BottomBarProps {
  focus: 'editor' | 'explorer' | 'preview'
  explorerOpen: boolean
  isDirty: boolean
  quitPending: boolean
  focusMode: boolean
}
