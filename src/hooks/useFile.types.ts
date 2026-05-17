export type FileType = 'markdown' | 'json' | 'unknown'

export interface UseFileReturn {
  filePath: string | null
  fileType: FileType
  error: string | null
  openFile: (path: string) => string[]
  saveFile: (path: string, lines: string[]) => boolean
}
