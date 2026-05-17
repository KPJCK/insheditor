import { Box, Text, useInput } from 'ink'
import { useEffect } from 'react'
import { mocha } from '../../theme/mocha.js'
import { highlightJsonLine } from './jsonHighlight.js'
import { buildScrollbar } from '../../utils/scrollbar.js'
import type { EditorProps } from './types.js'

/**
 * Editor renders the active text buffer line-by-line with a block cursor.
 * Applies JSON syntax highlighting when fileType is 'json'.
 * Handles all text-editing keyboard input when isActive is true.
 */
function Editor({
  lines, cursor, scrollOffset, dispatch, handleCopy, handlePaste,
  isActive, fileType, visibleRows,
  onSave, onQuit, onToggleExplorer, onToggleFocusMode, onNextPanel, focusMode,
}: EditorProps) {
  useInput((input, key) => {
    if (key.ctrl) {
      if (input === 's') { onSave(); return }
      if (input === 'q') { onQuit(); return }
      if (input === 'e') { onToggleExplorer(); return }
      if (input === 'w') { onToggleFocusMode(); return }
      if (input === 'z') { dispatch({ type: 'UNDO' }); return }
      if (input === 'y') { dispatch({ type: 'REDO' }); return }
      if (input === 'c') { handleCopy(); return }
      if (input === 'v') { handlePaste(); return }
      return
    }
    if (key.upArrow) { dispatch({ type: 'MOVE', dir: 'up' }); return }
    if (key.downArrow) { dispatch({ type: 'MOVE', dir: 'down' }); return }
    if (key.leftArrow) { dispatch({ type: 'MOVE', dir: 'left' }); return }
    if (key.rightArrow) { dispatch({ type: 'MOVE', dir: 'right' }); return }
    if (key.pageUp) {
      for (let i = 0; i < visibleRows; i++) dispatch({ type: 'MOVE', dir: 'up' })
      return
    }
    if (key.pageDown) {
      for (let i = 0; i < visibleRows; i++) dispatch({ type: 'MOVE', dir: 'down' })
      return
    }
    if (key.return) { dispatch({ type: 'NEWLINE' }); return }
    if (key.backspace || key.delete) { dispatch({ type: 'DELETE_BACK' }); return }
    if (key.tab) {
      if (focusMode) { onNextPanel(); return }
      dispatch({ type: 'TAB' })
      return
    }
    if (input === '\x7f') { dispatch({ type: 'DELETE_FWD' }); return }
    if (input && !key.meta) dispatch({ type: 'INSERT', char: input })
  }, { isActive })

  useEffect(() => {
    dispatch({ type: 'ADJUST_SCROLL', visibleRows })
  }, [cursor.row, visibleRows, dispatch])

  const sliced = lines.slice(scrollOffset, scrollOffset + visibleRows)
  const visibleLines = [...sliced]
  while (visibleLines.length < visibleRows) visibleLines.push('')
  const scrollbar = buildScrollbar(lines.length, scrollOffset, visibleRows)

  const renderLines = () => visibleLines.map((line, visIdx) => {
    const absRow = visIdx + scrollOffset
    const isActiveLine = absRow === cursor.row

    if (!isActiveLine) {
      const rendered = fileType === 'json' ? highlightJsonLine(line) : line
      return <Text key={absRow} wrap="truncate">{rendered || ' '}</Text>
    }

    const before = line.slice(0, cursor.col)
    const atCursor = line[cursor.col] ?? ' '
    const after = line.slice(cursor.col + 1)
    const beforeStr = fileType === 'json' ? highlightJsonLine(before) : before

    return (
      <Box key={absRow} flexDirection="row">
        <Text>{beforeStr}</Text>
        <Text backgroundColor={mocha.text} color={mocha.base}>{atCursor}</Text>
        <Text>{fileType === 'json' ? highlightJsonLine(after) : after}</Text>
      </Box>
    )
  })

  return (
    <Box
      flexGrow={3}
      flexDirection="column"
      borderStyle="round"
      borderColor={isActive ? mocha.mauve : mocha.overlay0}
    >
      <Box flexDirection="row">
        <Box flexGrow={1} flexDirection="column">
          {renderLines()}
        </Box>
        {scrollbar.length > 0 && (
          <Box width={1} flexDirection="column">
            {scrollbar.map((char, i) => <Text key={i}>{char}</Text>)}
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default Editor
