export interface BottomBarProps {
  focus: 'editor' | 'explorer' | 'preview'
  explorerOpen: boolean
  editorOpen: boolean
  isDirty: boolean
  quitPending: boolean
  focusMode: boolean
  explorerMode: 'navigate' | 'action'
}
