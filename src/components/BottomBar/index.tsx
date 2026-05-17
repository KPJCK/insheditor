import React from 'react'
import type { ReactNode } from 'react'
import { Box, Text } from 'ink'
import { mocha } from '../../theme/mocha.js'
import type { BottomBarProps } from './types.js'

function KeyBadge({ label }: { label: string }) {
  return (
    <>
      <Text color={mocha.overlay0}>[</Text>
      <Text backgroundColor={mocha.surface1} color={mocha.text} bold> {label} </Text>
      <Text color={mocha.overlay0}>]</Text>
    </>
  )
}

function Hint({ keys, action }: { keys: string[]; action: string }): ReactNode {
  return (
    <>
      {keys.map((k, i) => (
        <React.Fragment key={k}>
          {i > 0 && <Text color={mocha.overlay0}>+</Text>}
          <KeyBadge label={k} />
        </React.Fragment>
      ))}
      <Text color={mocha.subtext1}> {action}  </Text>
    </>
  )
}

/**
 * BottomBar shows context-sensitive keyboard shortcut hints.
 * Always shows shortcuts; shows an unsaved-changes warning above them when quitPending is true.
 * Displays [PANELS] mode label when focusMode is on, [EDIT] otherwise.
 */
function BottomBar({ focus, explorerOpen, editorOpen, isDirty, quitPending, focusMode, explorerMode }: BottomBarProps) {
  const modeLabel = focusMode ? '[PANELS]' : '[EDIT]'
  const modeColor = focusMode ? mocha.mauve : mocha.green

  let hintsJsx: ReactNode
  if (focusMode) {
    hintsJsx = (
      <Box flexDirection="row">
        <Hint keys={['Tab']} action="next panel" />
        <Hint keys={['Ctrl', 'W']} action="exit panels" />
        <Hint keys={['Ctrl', 'R']} action={editorOpen ? 'close editor' : 'open editor'} />
        <Hint keys={['Ctrl', 'E']} action="explorer" />
      </Box>
    )
  } else if (focus === 'editor') {
    hintsJsx = (
      <Box flexDirection="row">
        <Hint keys={['Ctrl', 'S']} action="save" />
        <Hint keys={['Ctrl', 'Q']} action="quit" />
        <Hint keys={['Ctrl', 'R']} action="close editor" />
        <Hint keys={['Ctrl', 'E']} action="explorer" />
        <Hint keys={['Ctrl', 'W']} action="panels" />
      </Box>
    )
  } else if (focus === 'explorer' && explorerMode === 'action') {
    hintsJsx = (
      <Box flexDirection="row">
        <Hint keys={['n']} action="new" />
        <Hint keys={['r']} action="rename" />
        <Hint keys={['d']} action="delete" />
        <Hint keys={['Space']} action="cancel" />
        <Hint keys={['Esc']} action="exit actions" />
      </Box>
    )
  } else if (focus === 'explorer') {
    hintsJsx = (
      <Box flexDirection="row">
        <Hint keys={['↑↓']} action="navigate" />
        <Hint keys={['Enter']} action="open" />
        <Hint keys={['Space']} action="actions" />
        <Hint keys={['[']} action="shrink" />
        <Hint keys={[']']} action="grow" />
        <Hint keys={['Ctrl', 'R']} action="edit file" />
      </Box>
    )
  } else {
    // preview
    hintsJsx = (
      <Box flexDirection="row">
        <Hint keys={['↑↓']} action="scroll" />
        <Hint keys={['PgUp/Dn']} action="page" />
        <Hint keys={['Ctrl', 'R']} action={editorOpen ? 'close editor' : 'open editor'} />
        <Hint keys={['Ctrl', 'E']} action="explorer" />
        <Hint keys={['Ctrl', 'W']} action="panels" />
      </Box>
    )
  }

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
        <Text color={mocha.overlay0}> </Text>
        {hintsJsx}
      </Box>
    </Box>
  )
}

export default BottomBar
