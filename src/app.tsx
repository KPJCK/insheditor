import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Box, Text, useWindowSize } from 'ink'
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
  const previewPanelRows = Math.floor(middleHeight / 2)
  const editorPanelRows  = middleHeight - previewPanelRows
  const previewVisibleRows = Math.max(1, previewPanelRows - 2)  // subtract top+bottom border
  const editorVisibleRows  = Math.max(1, editorPanelRows  - 2)

  const file = useFile(initialPath)
  const editor = useEditor([''])
  const explorer = useExplorer(process.cwd())
  const [focus, setFocus] = useState<'editor' | 'explorer' | 'preview'>('editor')
  const [focusMode, setFocusMode] = useState(false)
  const [quitPending, setQuitPending] = useState(false)
  const [previewScrollOffset, setPreviewScrollOffset] = useState(0)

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
      setFocus('editor')
    } else {
      explorer.openExplorer()
    }
  }, [explorer.explorerOpen, explorer.closeExplorer, explorer.openExplorer])

  const handleToggleFocusMode = useCallback(() => {
    setFocusMode(m => {
      const next = !m
      if (!next) setFocus('editor')
      return next
    })
  }, [])

  const handleNextPanel = useCallback(() => {
    setFocus(f => {
      if (f === 'editor') return explorer.explorerOpen ? 'explorer' : 'preview'
      if (f === 'explorer') return 'preview'
      return 'editor'
    })
  }, [explorer.explorerOpen])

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

  const scrollPendingRef = useRef(0)
  const scrollTimerRef   = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleScrollPreview = useCallback((delta: number) => {
    scrollPendingRef.current += delta
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current)
    scrollTimerRef.current = setTimeout(() => {
      setPreviewScrollOffset(o => Math.max(0, o + scrollPendingRef.current))
      scrollPendingRef.current = 0
    }, 50)
  }, [])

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
              onToggleFocusMode={handleToggleFocusMode}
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
              focusMode={focusMode}
              visibleRows={previewVisibleRows}
              onScrollPreview={handleScrollPreview}
              onToggleFocusMode={handleToggleFocusMode}
              onNextPanel={handleNextPanel}
              flexGrow={1}
            />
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
              onSave={handleSave}
              onQuit={handleQuit}
              onToggleExplorer={handleToggleExplorer}
              onToggleFocusMode={handleToggleFocusMode}
              onNextPanel={handleNextPanel}
              focusMode={focusMode}
              flexGrow={1}
            />
          </Box>
        </Box>
      )}
      <BottomBar
        focus={focus}
        explorerOpen={explorer.explorerOpen}
        isDirty={editor.isDirty}
        quitPending={quitPending}
        focusMode={focusMode}
      />
    </Box>
  )
}
