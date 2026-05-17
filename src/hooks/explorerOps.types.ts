export type FileEntry = {
  name: string
  path: string
  isDir: boolean
  depth: number
  expanded?: boolean
  parentPath?: string
}
