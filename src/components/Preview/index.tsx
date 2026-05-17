import { useMemo } from 'react'
import { Box, Text, useInput } from 'ink'
import { mocha } from '../../theme/mocha.js'
import { renderMarkdownLines } from '../../renderers/markdown.js'
import { renderJsonLines } from '../../renderers/json-tree.js'
import { buildScrollbar } from '../../utils/scrollbar.js'
import { wrapLines } from '../../utils/wrapLines.js'
import type { PreviewProps } from './types.js'

/**
 * Preview renders a scrollable line-based view of the current file.
 * Markdown and JSON get syntax-colored output; other types show a placeholder.
 * When isActive, arrow keys and Page Up/Down scroll the content.
 */
function Preview({ content, fileType, filePath, isActive, scrollOffset, onScrollPreview, visibleRows, onNextPanel, availableWidth }: PreviewProps) {
  const contentWidth = Math.max(1, availableWidth - 2 - 1 - 4)  // subtract panel borders (left+right) + scrollbar + padding (2 left, 2 right)

  const lines = useMemo(() => {
    if (fileType === 'markdown') return renderMarkdownLines(content, contentWidth)
    if (fileType === 'json') return renderJsonLines(content)
    return []
  }, [content, fileType, contentWidth])

  const wrappedLines = useMemo(
    () => wrapLines(lines, contentWidth),
    [lines, contentWidth]
  )

  const scrollBy = (delta: number) => {
    const maxOffset = Math.max(0, wrappedLines.length - visibleRows)
    const target    = Math.max(0, Math.min(scrollOffset + delta, maxOffset))
    const actual    = target - scrollOffset
    if (actual !== 0 && onScrollPreview) onScrollPreview(actual)
  }

  useInput((input, key) => {
    if (key.tab) { onNextPanel(); return }
    if (key.upArrow) { scrollBy(-1); return }
    if (key.downArrow) { scrollBy(1); return }
    if (key.pageUp) { scrollBy(-Math.max(3, Math.floor(visibleRows / 2))); return }
    if (key.pageDown) { scrollBy(Math.max(3, Math.floor(visibleRows / 2))); return }
  }, { isActive })

  const ext = filePath && filePath.includes('.') ? filePath.split('.').pop()! : ''

  const padded = useMemo(() => {
    const sliced = wrappedLines.slice(scrollOffset, scrollOffset + visibleRows)
    const result = [...sliced]
    while (result.length < visibleRows) result.push('')
    return result
  }, [wrappedLines, scrollOffset, visibleRows])

  const scrollbar = useMemo(
    () => buildScrollbar(wrappedLines.length, scrollOffset, visibleRows),
    [wrappedLines.length, scrollOffset, visibleRows]
  )

  return (
    <Box
      flexGrow={1}
      flexDirection="column"
      borderStyle="round"
      borderColor={isActive ? mocha.mauve : mocha.overlay0}
      overflow="hidden"
      width={availableWidth}
    >
      {fileType === 'unknown' ? (
        <Box flexDirection="column" paddingX={1} paddingY={1}>
          <Text color={mocha.peach}>⚠  No preview available{ext ? ` for .${ext} files` : ''}</Text>
          <Text color={mocha.overlay0}>   Edit freely — save with Ctrl+S</Text>
        </Box>
      ) : (
        <Box flexDirection="row">
          <Box flexGrow={1} flexDirection="column" paddingLeft={2} paddingRight={2} overflow="hidden">
            {padded.map((line, i) => (
              <Text key={scrollOffset + i} wrap="truncate">{line || ' '}</Text>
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
