import { useState, useCallback } from 'react'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import detectFileType from '../utils/detectFileType.js'
import type { FileType, UseFileReturn } from './useFile.types.js'

const useFile = (initialPath: string | null = null): UseFileReturn => {
  const [filePath, setFilePath] = useState<string | null>(initialPath)
  const [fileType, setFileType] = useState<FileType>(
    initialPath ? detectFileType(initialPath) : 'unknown'
  )
  const [error, setError] = useState<string | null>(null)

  const openFile = useCallback((path: string): string[] => {
    setFilePath(path)
    setFileType(detectFileType(path))
    setError(null)
    try {
      if (!existsSync(path)) {
        setError(`File not found: ${path}`)
        return ['']
      }
      return readFileSync(path, 'utf-8').split('\n')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read file')
      return ['']
    }
  }, [])

  const saveFile = useCallback((path: string, lines: string[]): boolean => {
    try {
      writeFileSync(path, lines.join('\n'), 'utf-8')
      setError(null)
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not write file')
      return false
    }
  }, [])

  return { filePath, fileType, error, openFile, saveFile }
}

export default useFile
