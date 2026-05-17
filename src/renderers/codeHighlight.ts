import { highlight } from 'cli-highlight'
import { Chalk } from 'chalk'

// Create a scoped chalk instance with truecolor forced — chalk auto-detects level
// from the TTY but insheditor always renders to a real terminal via Ink, so ANSI
// codes are always wanted. Using new Chalk({ level: 3 }) avoids mutating the
// global chalk instance at import time.
const chalk = new Chalk({ level: 3 })

const theme = {
  keyword:            chalk.hex('#cba6f7'),  // mauve
  built_in:           chalk.hex('#cba6f7'),  // mauve
  literal:            chalk.hex('#cba6f7'),  // mauve (true/false/null)
  string:             chalk.hex('#a6e3a1'),  // green
  number:             chalk.hex('#fab387'),  // peach
  function:           chalk.hex('#89b4fa'),  // blue
  'title.function':   chalk.hex('#89b4fa'),  // blue
  'title.class':      chalk.hex('#74c7ec'),  // sapphire
  type:               chalk.hex('#74c7ec'),  // sapphire
  class:              chalk.hex('#74c7ec'),  // sapphire
  comment:            chalk.hex('#6c7086'),  // overlay0
  attr:               chalk.hex('#89b4fa'),  // blue
  property:           chalk.hex('#89b4fa'),  // blue
  variable:           chalk.hex('#f5e0dc'),  // rosewater
  params:             chalk.hex('#f5e0dc'),  // rosewater
  operator:           chalk.hex('#cdd6f4'),  // text
  punctuation:        chalk.hex('#cdd6f4'),  // text
  meta:               chalk.hex('#6c7086'),  // overlay0
  tag:                chalk.hex('#cba6f7'),  // mauve (html tags)
  name:               chalk.hex('#cba6f7'),  // mauve (jsx component names)
  default:            chalk.hex('#cdd6f4'),  // text
}

/**
 * Highlight a code block with cli-highlight using the Catppuccin Mocha theme.
 * Returns the original code with ANSI escape codes embedded for each token.
 * Falls back to the input unchanged if the language is unknown or a parse error occurs.
 */
export function highlightCode(code: string, language?: string): string {
  if (!language) return code
  try {
    return highlight(code, { language, theme, ignoreIllegals: true })
  } catch {
    // unknown language or parse error — return original
    return code
  }
}
