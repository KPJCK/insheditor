import { extname } from 'path'
import type { FileType } from '../hooks/useFile.types.js'

function detectFileType(path: string): FileType {
  const ext = extname(path).toLowerCase()
  if (ext === '.md' || ext === '.markdown') return 'markdown'
  if (ext === '.json') return 'json'
  return 'unknown'
}

export default detectFileType
