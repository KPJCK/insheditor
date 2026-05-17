import { Box, Text } from 'ink'

interface AppProps {
  initialPath: string | null
}

export function App({ initialPath }: AppProps) {
  return (
    <Box>
      <Text>insheditor — {initialPath ?? 'no file'}</Text>
    </Box>
  )
}
