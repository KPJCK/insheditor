import { useMemo } from 'react'
import { Box, Text, useInput, useWindowSize } from 'ink'
import { mocha } from '../../theme/mocha.js'
import { renderMarkdownLines } from '../../renderers/markdown.js'
import { renderJsonLines } from '../../renderers/json-tree.js'
import { effectiveRows } from '../../utils/visibleLength.js'
import { buildScrollbar } from '../../utils/scrollbar.js'
import type { PreviewProps } from './types.js'

/**
 * Preview renders a scrollable line-based view of the current file.
 * Markdown and JSON get syntax-colored output; other types show a placeholder.
 * When isActive, arrow keys and Page Up/Down scroll the content.
 */
function Preview({ content, fileType, filePath, isActive, scrollOffset, onScrollPreview, focusMode, visibleRows, onToggleFocusMode, onNextPanel }: PreviewProps) {
  const { columns } = useWindowSize()

  useInput((input, key) => {
    if (key.ctrl && input === 'w') { onToggleFocusMode(); return }
    if (key.tab) { onNextPanel(); return }
    if (!onScrollPreview) return
    if (key.upArrow) { onScrollPreview(-1); return }
    if (key.downArrow) { onScrollPreview(1); return }
    if (key.pageUp) { onScrollPreview(-Math.max(3, Math.floor(visibleRows / 2))); return }
    if (key.pageDown) { onScrollPreview(Math.max(3, Math.floor(visibleRows / 2))); return }
  }, { isActive })

  const contentWidth = Math.max(1, columns - 4)  // subtract borders + padding

  const lines = useMemo(() => {
    if (fileType === 'markdown') return renderMarkdownLines(content, contentWidth)
    if (fileType === 'json') return renderJsonLines(content)
    return []
  }, [content, fileType, contentWidth])

  const rowHeights = useMemo(
    () => lines.map(line => effectiveRows(line, contentWidth)),
    [lines, contentWidth]
  )

  const ext = filePath && filePath.includes('.') ? filePath.split('.').pop()! : ''

  const visibleLines = useMemo(() => {
    const result: string[] = []
    let skipped = 0
    let used = 0
    for (let i = 0; i < lines.length; i++) {
      const h = rowHeights[i] ?? 1
      if (skipped < scrollOffset) { skipped += h; continue }
      if (used + h > visibleRows) break
      result.push(lines[i]!)
      used += h
    }
    return result
  }, [lines, rowHeights, scrollOffset, visibleRows])

  const scrollbar = useMemo(
    () => buildScrollbar(lines.length, scrollOffset, visibleRows),
    [lines.length, scrollOffset, visibleRows]
  )

  return (
    <Box
      flexGrow={2}
      flexDirection="column"
      borderStyle="round"
      borderColor={isActive ? mocha.mauve : mocha.overlay0}
    >
      {fileType === 'unknown' ? (
        <Box flexDirection="column" paddingX={1} paddingY={1}>
          <Text color={mocha.peach}>⚠  No preview available{ext ? ` for .${ext} files` : ''}</Text>
          <Text color={mocha.overlay0}>   Edit freely — save with Ctrl+S</Text>
        </Box>
      ) : (
        <Box flexDirection="row">
          <Box flexGrow={1} flexDirection="column" paddingLeft={1}>
            {visibleLines.map((line, i) => (
              <Text key={scrollOffset + i} wrap="wrap">{line}</Text>
            ))}
          </Box>
          {scrollbar.length > 0 && (
            <Box width={1} flexDirection="column">
              {scrollbar.map((char, i) => <Text key={i}>{char}</Text>)}
            </Box>
          )}
        </Box>
      )}
    </Box>
  )
}

export default Preview
