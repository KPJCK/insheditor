import { Box, Text } from 'ink'
import { mocha } from '../../theme/mocha.js'
import type { BottomBarProps } from './types.js'

/**
 * BottomBar shows context-sensitive keyboard shortcut hints.
 * Always shows shortcuts; shows an unsaved-changes warning above them when quitPending is true.
 * Displays [PANELS] mode label when focusMode is on, [EDIT] otherwise.
 */
function BottomBar({ focus, explorerOpen, isDirty, quitPending, focusMode }: BottomBarProps) {
  const modeLabel = focusMode ? '[PANELS]' : '[EDIT]'
  const modeColor = focusMode ? mocha.mauve : mocha.green

  const hints = focusMode
    ? 'Tab next panel · Ctrl+W exit panels · [ ] resize explorer'
    : focus === 'explorer'
      ? '[ ] resize · Enter open · n new · r rename · d delete · Space toggle · Ctrl+W panels'
      : focus === 'preview'
        ? '↑↓/PgUp/PgDn scroll · Ctrl+W panels'
        : `Ctrl+S save · Ctrl+Q quit · Ctrl+E explorer · Ctrl+W panels`

  return (
    <Box flexDirection="column">
      {quitPending && (
        <Box backgroundColor={mocha.surface0}>
          <Text color={mocha.peach}> ⚠ Unsaved changes — Ctrl+Q again to force quit · Ctrl+S to save </Text>
        </Box>
      )}
      <Box backgroundColor={mocha.surface0}>
        <Text> </Text>
        <Text bold color={modeColor}>{modeLabel}</Text>
        <Text color={mocha.overlay0}> {hints} </Text>
      </Box>
    </Box>
  )
}

export default BottomBar
