import { Box, Text, useInput, useWindowSize } from 'ink'
import { mocha } from '../../theme/mocha.js'
import { renderMarkdownLines } from '../../renderers/markdown.js'
import { renderJsonLines } from '../../renderers/json-tree.js'
import type { PreviewProps } from './types.js'

/**
 * Preview renders a scrollable line-based view of the current file.
 * Markdown and JSON get syntax-colored output; other types show a placeholder.
 * When isActive, arrow keys and Page Up/Down scroll the content.
 */
function Preview({ content, fileType, filePath, isActive, scrollOffset, onScrollPreview, focusMode, onToggleFocusMode, onNextPanel }: PreviewProps) {
  const { columns } = useWindowSize()
  const { rows } = useWindowSize()
  const visibleRows = rows - 4  // same calculation as App

  useInput((input, key) => {
    if (key.ctrl && input === 'w') { onToggleFocusMode(); return }
    if (key.tab) { onNextPanel(); return }
    if (!onScrollPreview) return
    if (key.upArrow) { onScrollPreview(-1); return }
    if (key.downArrow) { onScrollPreview(1); return }
    if (key.pageUp) { onScrollPreview(-visibleRows); return }
    if (key.pageDown) { onScrollPreview(visibleRows); return }
  }, { isActive })

  const previewWidth = Math.floor(columns * 2 / 5) - 4  // ~40% minus borders

  let lines: string[] = []
  if (fileType === 'markdown') {
    lines = renderMarkdownLines(content, previewWidth)
  } else if (fileType === 'json') {
    lines = renderJsonLines(content)
  }

  const ext = filePath && filePath.includes('.') ? filePath.split('.').pop()! : ''

  const visibleLines = lines.slice(scrollOffset, scrollOffset + visibleRows)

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
        <Box flexDirection="column" paddingX={1}>
          {visibleLines.map((line, i) => (
            <Text key={scrollOffset + i}>{line}</Text>
          ))}
        </Box>
      )}
    </Box>
  )
}

export default Preview
