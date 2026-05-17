import { Box, Text } from 'ink'
import { mocha } from '../../theme/mocha.js'
import MarkdownPreview from '../../renderers/markdown.js'
import JsonPreview from '../../renderers/json-tree.js'
import type { PreviewProps } from './types.js'

/**
 * Preview switches between MarkdownPreview, JsonPreview, and an
 * "unsupported file type" message based on fileType.
 */
function Preview({ content, fileType, filePath, isActive }: PreviewProps) {
  const ext = filePath ? filePath.split('.').pop() ?? '' : ''

  return (
    <Box
      flexGrow={2}
      flexDirection="column"
      borderStyle="round"
      borderColor={isActive ? mocha.mauve : mocha.overlay0}
      overflow="hidden"
    >
      {fileType === 'markdown' && <MarkdownPreview content={content} />}
      {fileType === 'json' && <JsonPreview content={content} />}
      {fileType === 'unknown' && (
        <Box flexDirection="column" padding={1}>
          <Text color={mocha.peach}>⚠  No preview available{ext ? ` for .${ext} files` : ''}</Text>
          <Text color={mocha.overlay0}>   Edit freely — save with Ctrl+S</Text>
        </Box>
      )}
    </Box>
  )
}

export default Preview
