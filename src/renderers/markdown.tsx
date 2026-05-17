import type { ReactNode } from 'react'
import { Box, Text } from 'ink'
import { marked, type Token, type Tokens } from 'marked'
import { mocha } from '../theme/mocha.js'
import { gradient } from '../theme/gradient.js'
import type { MarkdownPreviewProps } from './markdown.types.js'

function renderInline(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*(.+?)\*\*/g, `\x1b[1m\x1b[38;2;245;224;220m$1\x1b[0m`)
    .replace(/\*(.+?)\*/g, `\x1b[3m\x1b[38;2;243;139;168m$1\x1b[0m`)
    .replace(/`(.+?)`/g, `\x1b[38;2;148;226;213m$1\x1b[0m`)
    .replace(/\[(.+?)\]\(.+?\)/g, `\x1b[4m\x1b[38;2;137;180;250m$1\x1b[0m`)
}

function renderToken(token: Token, key: number): ReactNode {
  switch (token.type) {
    case 'heading': {
      const t = token as Tokens.Heading
      if (t.depth === 1) {
        return <Text key={key} bold>{gradient(t.text, mocha.mauve, mocha.blue)}</Text>
      }
      if (t.depth === 2) {
        return <Text key={key} bold>{gradient(t.text, mocha.blue, mocha.sapphire)}</Text>
      }
      return <Text key={key} bold color={mocha.sapphire}>{t.text}</Text>
    }
    case 'paragraph': {
      const t = token as Tokens.Paragraph
      return <Text key={key} color={mocha.text}>{renderInline(t.text)}{'\n'}</Text>
    }
    case 'list': {
      const t = token as Tokens.List
      return (
        <Box key={key} flexDirection="column">
          {t.items.map((item, i) => (
            <Text key={i} color={mocha.text}>
              <Text color={t.ordered ? mocha.peach : mocha.green}>
                {t.ordered ? `${i + 1}. ` : '● '}
              </Text>
              {renderInline(item.text)}
            </Text>
          ))}
        </Box>
      )
    }
    case 'blockquote': {
      const t = token as Tokens.Blockquote
      return (
        <Box key={key}>
          <Text color={mocha.mauve}>▌ </Text>
          <Text color={mocha.overlay0}>{t.text.replace(/\n/g, ' ')}</Text>
        </Box>
      )
    }
    case 'code': {
      const t = token as Tokens.Code
      return (
        <Box key={key} flexDirection="column" paddingLeft={1} paddingRight={1}>
          {t.text.split('\n').map((line, i) => (
            <Text key={i} color={mocha.teal} backgroundColor={mocha.surface0}>{line}</Text>
          ))}
        </Box>
      )
    }
    case 'hr':
      return <Text key={key} color={mocha.overlay0}>{'─'.repeat(40)}</Text>
    case 'space':
      return <Text key={key}>{' '}</Text>
    default:
      return null
  }
}

/**
 * MarkdownPreview parses content with marked and renders each token
 * as Ink Text elements styled with Catppuccin Mocha colors and gradients.
 */
function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const tokens = marked.lexer(content)
  return (
    <Box flexDirection="column">
      {tokens.map((token, i) => renderToken(token, i))}
    </Box>
  )
}

export default MarkdownPreview
