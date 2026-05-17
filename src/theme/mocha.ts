export const mocha = {
  base:      '#1e1e2e',
  surface0:  '#313244',
  surface1:  '#45475a',
  overlay0:  '#6c7086',
  subtext1:  '#bac2de',
  text:      '#cdd6f4',
  rosewater: '#f5e0dc',
  mauve:     '#cba6f7',
  pink:      '#f38ba8',
  red:       '#f38ba8',  // intentionally same as pink in Mocha
  peach:     '#fab387',
  green:     '#a6e3a1',
  teal:      '#94e2d5',
  sapphire:  '#74c7ec',
  blue:      '#89b4fa',
  lavender:  '#b4befe',
} as const

export type MochaColor = keyof typeof mocha
