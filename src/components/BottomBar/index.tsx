import { Box, Text } from 'ink'
import { mocha } from '../../theme/mocha.js'
import type { BottomBarProps } from './types.js'

/**
 * BottomBar shows context-sensitive keyboard shortcut hints.
 * Switches to an unsaved-changes warning when quitPending is true.
 */
function BottomBar({ focus, explorerOpen, isDirty, quitPending }: BottomBarProps) {
  if (quitPending) {
    return (
      <Box backgroundColor={mocha.surface0}>
        <Text color={mocha.peach}> Unsaved changes — Ctrl+Q again to force quit · Ctrl+S to save </Text>
      </Box>
    )
  }

  const hints =
    focus === 'explorer'
      ? 'Ctrl+W switch focus · ↑↓ navigate · Enter open · n new · r rename · d delete · Space toggle · [ ] resize'
      : focus === 'preview'
      ? '↑↓/PgUp/PgDn scroll · Ctrl+W switch focus'
      : `Ctrl+S save · Ctrl+Q quit · Ctrl+E ${explorerOpen ? 'hide' : 'show'} explorer · Ctrl+W switch focus`

  return (
    <Box backgroundColor={mocha.surface0}>
      <Text color={mocha.overlay0}> {hints} </Text>
    </Box>
  )
}

export default BottomBar
