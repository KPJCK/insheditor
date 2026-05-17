import React from 'react'
import { Box, Text, useInput } from 'ink'
import TextInput from 'ink-text-input'
import { mocha } from '../../theme/mocha.js'
import { gradient } from '../../theme/gradient.js'
import type { ExplorerProps } from './types.js'

/**
 * Explorer renders the file tree for the current working directory.
 * Handles navigation (↑↓←→) in navigate mode. Press Space to enter action
 * mode where file operations (n new, r rename, d delete) are available.
 */
function Explorer({
  visibleEntries, selectedIndex, explorerWidth, isActive, activeFilePath,
  promptMode, promptValue, explorerMode,
  moveUp, moveDown, expandOrOpen, collapse,
  beginNew, beginRename, confirmDelete, setPromptValue, confirmPrompt, cancelPrompt,
  enterActionMode, exitActionMode,
  onOpenFile, onDeleteFile, onNextPanel, onResizeExplorer,
}: ExplorerProps) {
  useInput((input, key) => {
    // 1. Prompt mode (inline new/rename input) — existing behavior
    if (promptMode !== 'none') {
      if (key.return) {
        const result = confirmPrompt()
        if (result.openPath) onOpenFile(result.openPath)
      }
      if (key.escape) cancelPrompt()
      return
    }

    // 2. Action mode — only file-op keys + escape/space to cancel
    if (explorerMode === 'action') {
      if (key.escape || input === ' ') { exitActionMode(); return }
      if (input === 'n') { exitActionMode(); beginNew(); return }
      if (input === 'r') { exitActionMode(); beginRename(); return }
      if (input === 'd') {
        const entry = visibleEntries[selectedIndex]
        if (entry) {
          confirmDelete()
          onDeleteFile(entry.path)
        }
        exitActionMode()
        return
      }
      return  // ignore all other keys in action mode
    }

    // 3. Navigate mode — default
    if (key.tab) { onNextPanel(); return }
    if (key.upArrow) { moveUp(); return }
    if (key.downArrow) { moveDown(); return }
    if (key.rightArrow || key.return) {
      const result = expandOrOpen()
      if (result.openPath) onOpenFile(result.openPath)
      return
    }
    if (key.leftArrow) { collapse(); return }
    if (input === '[') { onResizeExplorer(-2); return }
    if (input === ']') { onResizeExplorer(2); return }
    if (input === ' ') { enterActionMode(); return }
  }, { isActive })

  const filesLabel = gradient('FILES', mocha.mauve, mocha.pink)
  const header = isActive ? `\x1b[1m${filesLabel}\x1b[0m` : 'FILES'

  return (
    <Box
      width={explorerWidth}
      flexDirection="column"
      borderStyle="round"
      borderColor={isActive ? mocha.mauve : mocha.overlay0}
      flexShrink={0}
    >
      <Text> {header}</Text>
      {visibleEntries.map((entry, i) => {
        const isSelected = i === selectedIndex && isActive
        const isOpen = activeFilePath === entry.path
        const indent = '  '.repeat(entry.depth)
        const icon = entry.isDir ? (entry.expanded ? '▼ ' : '▶ ') : '  '
        const name = entry.name.slice(0, explorerWidth - entry.depth * 2 - 4)

        return (
          <Text
            key={entry.path}
            backgroundColor={isSelected ? mocha.surface1 : isOpen ? mocha.surface0 : undefined}
            color={entry.isDir ? mocha.blue : isOpen ? mocha.mauve : mocha.text}
          >
            {indent}{icon}{name}
          </Text>
        )
      })}
      {promptMode !== 'none' && (
        <Box>
          <Text color={mocha.peach}>{promptMode === 'new' ? 'New: ' : 'Rename: '}</Text>
          <TextInput value={promptValue} onChange={setPromptValue} />
        </Box>
      )}
    </Box>
  )
}

export default Explorer
