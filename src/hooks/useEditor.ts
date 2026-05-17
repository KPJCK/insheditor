import { useReducer, useCallback } from 'react'
import {
  type Cursor, insertChar, deleteBackward, deleteForward,
  insertNewline, moveCursor, moveToLineStart, moveToLineEnd,
} from './editorOps.js'
import type { Snapshot, EditorAction, UseEditorReturn } from './useEditor.types.js'

type State = {
  lines: string[]
  cursor: Cursor
  scrollOffset: number
  isDirty: boolean
  undoStack: Snapshot[]
  redoStack: Snapshot[]
}

function snapshot(state: State): State {
  return {
    ...state,
    undoStack: [...state.undoStack.slice(-99), { lines: [...state.lines], cursor: { ...state.cursor } }],
    redoStack: [],
  }
}

function applyMut(
  state: State,
  fn: (l: string[], c: Cursor) => { lines: string[]; cursor: Cursor }
): State {
  const s = snapshot(state)
  const result = fn(s.lines, s.cursor)
  return { ...s, lines: result.lines, cursor: result.cursor, isDirty: true }
}

function editorReducer(state: State, action: EditorAction): State {
  switch (action.type) {
    case 'INSERT':      return applyMut(state, (l, c) => insertChar(l, c, action.char))
    case 'DELETE_BACK': return applyMut(state, deleteBackward)
    case 'DELETE_FWD':  return applyMut(state, deleteForward)
    case 'NEWLINE':     return applyMut(state, insertNewline)
    case 'TAB':         return applyMut(state, (l, c) => {
      const r1 = insertChar(l, c, ' ')
      return insertChar(r1.lines, r1.cursor, ' ')
    })
    case 'MOVE':
      return { ...state, cursor: moveCursor(state.lines, state.cursor, action.dir) }
    case 'HOME':
      return { ...state, cursor: moveToLineStart(state.cursor) }
    case 'END':
      return { ...state, cursor: moveToLineEnd(state.lines, state.cursor) }
    case 'UNDO': {
      if (state.undoStack.length === 0) return state
      const snap = state.undoStack[state.undoStack.length - 1]!
      return {
        ...state,
        lines: snap.lines,
        cursor: snap.cursor,
        isDirty: state.undoStack.length > 1,
        undoStack: state.undoStack.slice(0, -1),
        redoStack: [...state.redoStack, { lines: state.lines, cursor: state.cursor }],
      }
    }
    case 'REDO': {
      if (state.redoStack.length === 0) return state
      const snap = state.redoStack[state.redoStack.length - 1]!
      return {
        ...state,
        lines: snap.lines,
        cursor: snap.cursor,
        isDirty: true,
        undoStack: [...state.undoStack, { lines: state.lines, cursor: state.cursor }],
        redoStack: state.redoStack.slice(0, -1),
      }
    }
    case 'PASTE':
      return applyMut(state, (l, c) => insertChar(l, c, action.text))
    case 'SET_LINES':
      return { lines: action.lines, cursor: { row: 0, col: 0 }, scrollOffset: 0, isDirty: false, undoStack: [], redoStack: [] }
    case 'MARK_CLEAN':
      return { ...state, isDirty: false }
    case 'ADJUST_SCROLL': {
      const row = state.cursor.row
      let offset = state.scrollOffset
      if (row < offset) offset = row
      if (row >= offset + action.visibleRows) offset = row - action.visibleRows + 1
      return { ...state, scrollOffset: offset }
    }
    default:
      return state
  }
}

const useEditor = (initial: string[] = ['']): UseEditorReturn => {
  const [state, dispatch] = useReducer(editorReducer, {
    lines: initial,
    cursor: { row: 0, col: 0 },
    scrollOffset: 0,
    isDirty: false,
    undoStack: [],
    redoStack: [],
  })

  const handleCopy = useCallback(() => {
    try {
      const text = state.lines[state.cursor.row] ?? ''
      Bun.spawnSync(['pbcopy'], { stdin: Buffer.from(text) })
    } catch {}
  }, [state.lines, state.cursor.row])

  const handlePaste = useCallback(() => {
    try {
      const proc = Bun.spawnSync(['pbpaste'])
      const text = new TextDecoder().decode(proc.stdout)
      dispatch({ type: 'PASTE', text })
    } catch {}
  }, [])

  return { ...state, dispatch, handleCopy, handlePaste }
}

export default useEditor
