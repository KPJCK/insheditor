import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Box, Text, useWindowSize, useInput } from 'ink'
import useEditor from './hooks/useEditor.js'
import useExplorer from './hooks/useExplorer.js'
import useFile from './hooks/useFile.js'
import TopBar from './components/TopBar/index.js'
import BottomBar from './components/BottomBar/index.js'
import Editor from './components/Editor/index.js'
import Preview from './components/Preview/index.js'
import Explorer from './components/Explorer/index.js'
import { mocha } from './theme/mocha.js'
import type { AppProps } from './app.types.js'

/**
 * App is the root component that composes all hooks and panels.
 * Owns global focus state and keyboard-driven navigation between panels.
 */
export function App({ initialPath }: AppProps) {
  const { columns: termWidth, rows: termHeight } = useWindowSize()
  const middleHeight = termHeight - 2  // subtract TopBar + BottomBar
  const fullSectionRows = Math.max(1, middleHeight - 2)  // Preview takes everything, minus borders
  const previewPanelRows = Math.floor(middleHeight / 2)
  const editorPanelRows  = middleHeight - previewPanelRows
  const previewVisibleRows = Math.max(1, previewPanelRows - 2)  // subtract top+bottom border
  const editorVisibleRows  = Math.max(1, editorPanelRows  - 2)

  const file = useFile(initialPath)
  const editor = useEditor([''])
  const explorer = useExplorer(process.cwd())
  const [focus, setFocus] = useState<'editor' | 'explorer' | 'preview'>('preview')
  const [editorOpen, setEditorOpen] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const [quitPending, setQuitPending] = useState(false)
  const [previewScrollOffset, setPreviewScrollOffset] = useState(0)
  const focusBeforeEditorRef = useRef<'editor' | 'explorer' | 'preview'>('preview')

  useEffect(() => {
    if (initialPath) {
      const lines = file.openFile(initialPath)
      editor.dispatch({ type: 'SET_LINES', lines })
      setPreviewScrollOffset(0)
    }
  }, [initialPath]) // file.openFile and editor.dispatch are stable (useCallback/useReducer)

  const handleSave = useCallback(() => {
    if (!file.filePath) return
    const ok = file.saveFile(file.filePath, editor.lines)
    if (ok) editor.dispatch({ type: 'MARK_CLEAN' })
  }, [file.filePath, file.saveFile, editor.lines, editor.dispatch])

  const handleQuit = useCallback(() => {
    if (!editor.isDirty) { process.exit(0) }
    if (quitPending) { process.exit(0) }
    setQuitPending(true)
    setTimeout(() => setQuitPending(false), 3000)
  }, [editor.isDirty, quitPending])

  const handleToggleExplorer = useCallback(() => {
    if (explorer.explorerOpen) {
      explorer.closeExplorer()
      if (focus === 'explorer') setFocus(editorOpen ? 'editor' : 'preview')
    } else {
      explorer.openExplorer()
      setFocus('explorer')
    }
  }, [explorer.explorerOpen, explorer.closeExplorer, explorer.openExplorer, focus, editorOpen])

  const handleToggleEditor = useCallback(() => {
    setEditorOpen(open => {
      if (open) {
        // closing — restore previous focus, falling back if it's no longer visible
        if (focus === 'editor') {
          const prev = focusBeforeEditorRef.current
          if (prev === 'explorer' && !explorer.explorerOpen) {
            setFocus('preview')
          } else {
            setFocus(prev)
          }
        }
        return false
      }
      // opening — remember current focus, then move to editor
      focusBeforeEditorRef.current = focus
      setFocus('editor')
      return true
    })
  }, [focus, explorer.explorerOpen])

  const handleToggleFocusMode = useCallback(() => {
    setFocusMode(m => {
      const next = !m
      if (!next) setFocus(editorOpen ? 'editor' : 'preview')
      return next
    })
  }, [editorOpen])

  const handleNextPanel = useCallback(() => {
    setFocus(f => {
      const visible: ('editor' | 'explorer' | 'preview')[] = []
      if (editorOpen) visible.push('editor')
      if (explorer.explorerOpen) visible.push('explorer')
      visible.push('preview')
      const idx = visible.indexOf(f)
      return visible[(idx + 1) % visible.length] ?? 'preview'
    })
  }, [editorOpen, explorer.explorerOpen])

  const handleOpenFile = useCallback((path: string) => {
    const lines = file.openFile(path)
    editor.dispatch({ type: 'SET_LINES', lines })
    setPreviewScrollOffset(0)
  }, [file.openFile, editor.dispatch])

  const handleDeleteFile = useCallback((path: string) => {
    if (file.filePath === path) {
      editor.dispatch({ type: 'SET_LINES', lines: [''] })
    }
  }, [file.filePath, editor.dispatch])

  const handleScrollPreview = useCallback((delta: number) => {
    setPreviewScrollOffset(o => Math.max(0, o + delta))
  }, [])

  // Global shortcuts — fire from any focused panel
  useInput((input, key) => {
    if (!key.ctrl) return
    if (input === 's') { handleSave(); return }
    if (input === 'q') { handleQuit(); return }
    if (input === 'e') { handleToggleExplorer(); return }
    if (input === 'r') {
      if (focus === 'explorer' && !editorOpen) {
        // Auto-load the file only when a non-directory entry is selected;
        // if a dir is selected (or explorer is empty), still open the editor
        // with the existing buffer so Ctrl+R always has an effect.
        const entry = explorer.visibleEntries[explorer.selectedIndex]
        if (entry && !entry.isDir) {
          const lines = file.openFile(entry.path)
          editor.dispatch({ type: 'SET_LINES', lines })
          setPreviewScrollOffset(0)
        }
      }
      handleToggleEditor()
      return
    }
    if (input === 'w') { handleToggleFocusMode(); return }
  })

  const explorerCols = explorer.explorerOpen ? explorer.explorerWidth + 2 : 0  // +2 for Explorer borders
  const availableWidth = termWidth - explorerCols  // width of the right vertical column

  const isTooNarrow = termWidth < 60

  return (
    <Box flexDirection="column" height={termHeight}>
      <TopBar
        filePath={file.filePath}
        isDirty={editor.isDirty}
        cursor={editor.cursor}
        termWidth={termWidth}
      />
      {isTooNarrow ? (
        <Box flexGrow={1}>
          <Box borderStyle="round" borderColor={mocha.peach} flexGrow={1}>
            <Text color={mocha.peach}>⚠ Terminal too narrow (min 60 cols recommended)</Text>
          </Box>
        </Box>
      ) : (
        <Box flexGrow={1} flexDirection="row" overflow="hidden">
          {explorer.explorerOpen && (
            <Explorer
              {...explorer}
              isActive={focus === 'explorer'}
              activeFilePath={file.filePath}
              onOpenFile={handleOpenFile}
              onDeleteFile={handleDeleteFile}
              onNextPanel={handleNextPanel}
              onResizeExplorer={explorer.resizeExplorer}
            />
          )}
          <Box flexGrow={1} flexDirection="column" overflow="hidden">
            <Preview
              content={editor.lines.join('\n')}
              fileType={file.fileType}
              filePath={file.filePath}
              isActive={focus === 'preview'}
              scrollOffset={previewScrollOffset}
              visibleRows={editorOpen ? previewVisibleRows : fullSectionRows}
              onScrollPreview={handleScrollPreview}
              onNextPanel={handleNextPanel}
              availableWidth={availableWidth}
            />
            {editorOpen && (
              <Editor
                lines={editor.lines}
                cursor={editor.cursor}
                scrollOffset={editor.scrollOffset}
                isDirty={editor.isDirty}
                dispatch={editor.dispatch}
                handleCopy={editor.handleCopy}
                handlePaste={editor.handlePaste}
                isActive={focus === 'editor'}
                fileType={file.fileType}
                visibleRows={editorVisibleRows}
                onToggleFocusMode={handleToggleFocusMode}
                onNextPanel={handleNextPanel}
                focusMode={focusMode}
              />
            )}
          </Box>
        </Box>
      )}
      <BottomBar
        focus={focus}
        explorerOpen={explorer.explorerOpen}
        editorOpen={editorOpen}
        isDirty={editor.isDirty}
        quitPending={quitPending}
        focusMode={focusMode}
        explorerMode={explorer.explorerMode}
      />
    </Box>
  )
}
