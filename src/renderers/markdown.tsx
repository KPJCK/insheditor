import type { ReactNode } from 'react'
import { Box, Text } from 'ink'
import { marked, type Token, type Tokens } from 'marked'
import { mocha } from '../theme/mocha.js'
import { gradient } from '../theme/gradient.js'
import { visibleLength } from '../utils/visibleLength.js'
import { colorizeColorCodes } from '../utils/colorize.js'
import type { MarkdownPreviewProps } from './markdown.types.js'
import { highlightCode } from './codeHighlight.js'

/**
 * renderMarkdownLines parses markdown content and returns an array of
 * ANSI-styled strings, one per terminal line, for line-slicing scroll.
 */
export function renderMarkdownLines(content: string, width: number): string[] {
  const tokens = marked.lexer(content)
  const lines: string[] = []

  for (const token of tokens) {
    switch (token.type) {
      case 'heading': {
        const t = token as Tokens.Heading
        if (t.depth === 1) {
          const title = gradient(t.text, mocha.mauve, mocha.blue)
          const underline = '═'.repeat(Math.min(visibleLength(t.text) + 2, width - 2))
          lines.push('')  // blank before
          lines.push(`\x1b[1m${title}\x1b[0m`)
          lines.push(`\x1b[38;2;245;224;220m${underline}\x1b[0m`)  // rosewater
          lines.push('')  // blank after
        } else if (t.depth === 2) {
          const underline = '─'.repeat(Math.min(t.text.length + 2, width - 2))
          lines.push('')
          lines.push(`\x1b[1m\x1b[38;2;137;180;250m${t.text}\x1b[0m`)  // bold blue
          lines.push(`\x1b[38;2;108;112;134m${underline}\x1b[0m`)  // overlay0
          lines.push('')
        } else {
          lines.push(`\x1b[1m\x1b[38;2;116;199;236m${t.text}\x1b[0m`)  // bold sapphire
          lines.push('')
        }
        break
      }
      case 'paragraph': {
        const t = token as Tokens.Paragraph
        lines.push(renderInline(t.text))
        lines.push('')
        break
      }
      case 'list': {
        const t = token as Tokens.List
        t.items.forEach((item, i) => {
          if (t.ordered) {
            lines.push(`\x1b[38;2;250;179;135m${i + 1}. \x1b[0m${renderInline(item.text)}`)
          } else {
            lines.push(`\x1b[38;2;166;227;161m● \x1b[0m${renderInline(item.text)}`)
          }
        })
        lines.push('')
        break
      }
      case 'blockquote': {
        const t = token as Tokens.Blockquote
        const border = '\x1b[38;2;180;190;254m┃ \x1b[0m'   // lavender
        const text   = '\x1b[38;2;186;194;222m'              // subtext1
        const rst    = '\x1b[0m'
        for (const bLine of t.text.split('\n')) {
          lines.push(`${border}${text}${bLine}${rst}`)
        }
        lines.push('')
        break
      }
      case 'code': {
        const t = token as Tokens.Code
        const lang = t.lang ? ` ${t.lang} ` : ''
        const frameWidth = width - 2
        const topBar = lang
          ? `╭─${lang}${'─'.repeat(Math.max(0, frameWidth - lang.length - 2))}╮`
          : `╭${'─'.repeat(frameWidth)}╮`
        const botBar = `╰${'─'.repeat(frameWidth)}╯`
        const dim = '\x1b[38;2;108;112;134m'   // overlay0
        const bg  = '\x1b[48;2;49;50;68m'      // surface0 bg
        const rst = '\x1b[0m'

        const highlighted = highlightCode(t.text, t.lang)
        lines.push('')
        lines.push(`${dim}${topBar}${rst}`)
        for (const codeLine of highlighted.split('\n')) {
          lines.push(`${dim}│${rst} ${bg}${colorizeColorCodes(codeLine)}${rst}`)
        }
        lines.push(`${dim}${botBar}${rst}`)
        lines.push('')
        break
      }
      case 'hr': {
        lines.push(`\x1b[38;2;205;214;244m${'━'.repeat(Math.max(4, width - 4))}\x1b[0m`)
        break
      }
      case 'space': {
        lines.push('')
        break
      }
      default:
        break
    }
  }

  return lines
}

function renderInline(text: string): string {
  return colorizeColorCodes(
    text
      .replace(/<[^>]+>/g, '')
      .replace(/\*\*(.+?)\*\*/g, `\x1b[1m\x1b[38;2;245;224;220m$1\x1b[0m`)
      .replace(/\*(.+?)\*/g, `\x1b[3m\x1b[38;2;243;139;168m$1\x1b[0m`)
      .replace(/`(.+?)`/g, `\x1b[38;2;148;226;213m\x1b[48;2;49;50;68m$1\x1b[0m`)
      .replace(/\[(.+?)\]\(.+?\)/g, `\x1b[4m\x1b[38;2;137;180;250m$1\x1b[0m`)
  )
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
      return <Text key={key} color={mocha.overlay0}>{'━'.repeat(40)}</Text>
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
