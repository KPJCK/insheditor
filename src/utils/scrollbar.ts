const TRACK = '\x1b[38;2;108;112;134m│\x1b[0m'   // overlay0
const THUMB = '\x1b[38;2;203;166;247m█\x1b[0m'   // mauve
const TOP   = '\x1b[38;2;108;112;134m╷\x1b[0m'
const BOT   = '\x1b[38;2;108;112;134m╵\x1b[0m'

export function buildScrollbar(total: number, offset: number, visible: number): string[] {
  if (total <= visible) return []
  const trackLen = Math.max(2, visible)
  const maxOffset = Math.max(1, total - visible)
  const thumbPos = Math.round((offset / maxOffset) * (trackLen - 1))
  return Array.from({ length: trackLen }, (_, i) => {
    if (i === 0) return TOP
    if (i === trackLen - 1) return BOT
    return i === thumbPos ? THUMB : TRACK
  })
}
