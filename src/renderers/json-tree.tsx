import type { ReactElement } from 'react'
import { Box, Text } from 'ink'
import { mocha } from '../theme/mocha.js'
import type { JsonValue, JsonPreviewProps } from './json-tree.types.js'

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
        <Text>{indent}{labelEl}<Text color={mocha.subtext1}>{'['}</Text></Text>
        {value.map((item, i) => (
          <JsonNode key={i} value={item} depth={depth + 1} label={String(i)} />
        ))}
        <Text>{indent}<Text color={mocha.subtext1}>{']'}</Text></Text>
      </Box>
    )
  }
  // object
  const entries = Object.entries(value as Record<string, JsonValue>)
  return (
    <Box flexDirection="column">
      <Text>{indent}{labelEl}<Text color={mocha.subtext1}>{'{'}</Text></Text>
      {entries.map(([k, v]) => (
        <JsonNode key={k} value={v} depth={depth + 1} label={k} />
      ))}
      <Text>{indent}<Text color={mocha.subtext1}>{'}'}</Text></Text>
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
