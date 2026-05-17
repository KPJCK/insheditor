import type { ReactElement } from 'react'
import { Box, Text } from 'ink'
import { mocha } from '../theme/mocha.js'
import type { JsonValue, JsonPreviewProps } from './json-tree.types.js'

// ANSI color constants for renderJsonLines
const C_KEY     = '\x1b[38;2;137;180;250m'  // blue
const C_STR     = '\x1b[38;2;166;227;161m'  // green
const C_NUM     = '\x1b[38;2;250;179;135m'  // peach
const C_BOOL    = '\x1b[38;2;203;166;247m'  // mauve
const C_NULL    = '\x1b[38;2;243;139;168m'  // red
const SAPPHIRE  = '\x1b[38;2;116;199;236m'  // #74c7ec
const C_RESET   = '\x1b[0m'

function renderJsonValue(value: JsonValue, depth: number, lines: string[], label?: string, isLast = true): void {
  const indent = '  '.repeat(depth)
  const labelStr = label !== undefined ? `${C_KEY}"${label}": ${C_RESET}` : ''
  const comma = isLast ? '' : ','

  if (value === null) {
    lines.push(`${indent}${labelStr}${C_NULL}null${C_RESET}${comma}`)
    return
  }
  if (typeof value === 'boolean') {
    lines.push(`${indent}${labelStr}${C_BOOL}${String(value)}${C_RESET}${comma}`)
    return
  }
  if (typeof value === 'number') {
    lines.push(`${indent}${labelStr}${C_NUM}${value}${C_RESET}${comma}`)
    return
  }
  if (typeof value === 'string') {
    lines.push(`${indent}${labelStr}${C_STR}"${value}"${C_RESET}${comma}`)
    return
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      lines.push(`${indent}${labelStr}${SAPPHIRE}[]${C_RESET}${comma}`)
      return
    }
    lines.push(`${indent}${labelStr}${SAPPHIRE}[${C_RESET}`)
    for (let i = 0; i < value.length; i++) {
      renderJsonValue(value[i], depth + 1, lines, undefined, i === value.length - 1)
    }
    lines.push(`${indent}${SAPPHIRE}]${C_RESET}${comma}`)
    return
  }
  // object
  const entries = Object.entries(value as Record<string, JsonValue>)
  if (entries.length === 0) {
    lines.push(`${indent}${labelStr}${SAPPHIRE}{}${C_RESET}${comma}`)
    return
  }
  lines.push(`${indent}${labelStr}${SAPPHIRE}{${C_RESET}`)
  for (let i = 0; i < entries.length; i++) {
    const [k, v] = entries[i]
    renderJsonValue(v, depth + 1, lines, k, i === entries.length - 1)
  }
  lines.push(`${indent}${SAPPHIRE}}${C_RESET}${comma}`)
}

/**
 * renderJsonLines returns ANSI-colored lines for JSON content, suitable
 * for line-slicing scroll in the Preview component.
 */
export function renderJsonLines(content: string): string[] {
  if (content.trim() === '') {
    return [`${C_NULL}{ }${C_RESET}`]
  }
  try {
    const parsed = JSON.parse(content) as JsonValue
    const lines: string[] = []
    renderJsonValue(parsed, 0, lines)
    return lines
  } catch (e) {
    const match = String(e).match(/position (\d+)/)
    const pos = match ? ` at position ${match[1]}` : ''
    return [`${C_NULL}⚠ Invalid JSON${pos}${C_RESET}`]
  }
}

interface JsonNodeProps { value: JsonValue; depth?: number; label?: string }

function JsonNode({ value, depth = 0, label }: JsonNodeProps): ReactElement {
  const indent = '  '.repeat(depth)

  const labelEl = label !== undefined ? (
    <Text color={mocha.blue}>"{label}": </Text>
  ) : null

  if (value === null) {
    return <Text>{indent}{labelEl}<Text color={mocha.red}>null</Text></Text>
  }
  if (typeof value === 'boolean') {
    return <Text>{indent}{labelEl}<Text color={mocha.mauve}>{String(value)}</Text></Text>
  }
  if (typeof value === 'number') {
    return <Text>{indent}{labelEl}<Text color={mocha.peach}>{value}</Text></Text>
  }
  if (typeof value === 'string') {
    return <Text>{indent}{labelEl}<Text color={mocha.green}>"{value}"</Text></Text>
  }
  if (Array.isArray(value)) {
    return (
      <Box flexDirection="column">
        <Text>{indent}{labelEl}<Text color={mocha.sapphire}>{'['}</Text></Text>
        {value.map((item, i) => (
          <JsonNode key={i} value={item} depth={depth + 1} label={String(i)} />
        ))}
        <Text>{indent}<Text color={mocha.sapphire}>{']'}</Text></Text>
      </Box>
    )
  }
  // object
  const entries = Object.entries(value as Record<string, JsonValue>)
  return (
    <Box flexDirection="column">
      <Text>{indent}{labelEl}<Text color={mocha.sapphire}>{'{'}</Text></Text>
      {entries.map(([k, v]) => (
        <JsonNode key={k} value={v} depth={depth + 1} label={k} />
      ))}
      <Text>{indent}<Text color={mocha.sapphire}>{'}'}</Text></Text>
    </Box>
  )
}

/**
 * JsonPreview renders a parsed JSON value as a coloured recursive tree.
 * Shows an inline parse error message if content is not valid JSON.
 */
function JsonPreview({ content }: JsonPreviewProps) {
  if (content.trim() === '') {
    return <Text color={mocha.overlay0}>{'{ }'}</Text>
  }
  try {
    const parsed = JSON.parse(content) as JsonValue
    return <JsonNode value={parsed} />
  } catch (e) {
    const match = String(e).match(/position (\d+)/)
    const pos = match ? ` at position ${match[1]}` : ''
    return <Text color={mocha.red}>⚠ Invalid JSON{pos}</Text>
  }
}

export default JsonPreview
