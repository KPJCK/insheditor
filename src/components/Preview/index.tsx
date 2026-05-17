import { Box, Text, useInput, useWindowSize } from 'ink'
import { mocha } from '../../theme/mocha.js'
import MarkdownPreview from '../../renderers/markdown.js'
import JsonPreview from '../../renderers/json-tree.js'
import type { PreviewProps } from './types.js'

/**
 * Preview switches between MarkdownPreview, JsonPreview, and an
 * "unsupported file type" message based on fileType.
 * Supports scrolling via ↑/↓ and Page Up/Down when isActive is true.
 */
function Preview({ content, fileType, filePath, isActive, scrollOffset, focusMode, onScrollPreview, onToggleFocusMode, onNextPanel }: PreviewProps) {
  const ext = filePath ? filePath.split('.').pop() ?? '' : ''
  const { rows: termHeight } = useWindowSize()
  // Subtract border (2) + topbar (1) + bottombar (1)
  const visibleRows = Math.max(1, termHeight - 4)

  useInput((input, key) => {
    if (key.ctrl && input === 'w') { onToggleFocusMode(); return }
    if (key.tab) { onNextPanel(); return }
    if (!onScrollPreview) return
    if (key.upArrow) { onScrollPreview(-1); return }
    if (key.downArrow) { onScrollPreview(1); return }
    if (key.pageUp) { onScrollPreview(-visibleRows); return }
    if (key.pageDown) { onScrollPreview(visibleRows); return }
  }, { isActive })

  return (
    <Box
      flexGrow={2}
      flexDirection="column"
      borderStyle="round"
      borderColor={isActive ? mocha.mauve : mocha.overlay0}
      overflow="hidden"
    >
      <Box marginTop={-scrollOffset} flexDirection="column">
        {fileType === 'markdown' && <MarkdownPreview content={content} />}
        {fileType === 'json' && <JsonPreview content={content} />}
        {fileType === 'unknown' && (
          <Box flexDirection="column" padding={1}>
            <Text color={mocha.peach}>⚠  No preview available{ext ? ` for .${ext} files` : ''}</Text>
            <Text color={mocha.overlay0}>   Edit freely — save with Ctrl+S</Text>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default Preview
