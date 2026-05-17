import { Box, Text } from 'ink'
import { mocha } from '../../theme/mocha.js'
import { gradient } from '../../theme/gradient.js'
import type { TopBarProps } from './types.js'

/**
 * TopBar displays the current filename, unsaved-changes indicator, and
 * cursor position (Ln/Col). Filename uses a Mauve→Blue gradient.
 */
function TopBar({ filePath, isDirty, cursor, termWidth }: TopBarProps) {
  const name = filePath ? filePath.split('/').pop()! : '[no file]'
  const dirtyMark = isDirty ? '● ' : '  '
  const position = `Ln ${cursor.row + 1}, Col ${cursor.col + 1}`
  const title = `${dirtyMark}${name}`
  const label = gradient(title, mocha.mauve, mocha.blue)
  const gap = ' '.repeat(Math.max(1, termWidth - title.length - position.length - 2))

  return (
    <Box backgroundColor={mocha.surface0} width={termWidth}>
      <Text> {label}{gap}{position} </Text>
    </Box>
  )
}

export default TopBar
