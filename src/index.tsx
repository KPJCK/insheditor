#!/usr/bin/env bun
import { defineCommand, runMain } from 'citty'
import { render } from 'ink'
import { App } from './app.js'

const main = defineCommand({
  meta: { name: 'insheditor', description: 'Terminal editor for Markdown and JSON' },
  args: {
    file: { type: 'positional', required: false, description: 'File to open' },
  },
  run({ args }) {
    render(<App initialPath={args.file ?? null} />, { alternateScreen: true })
  },
})

runMain(main)
