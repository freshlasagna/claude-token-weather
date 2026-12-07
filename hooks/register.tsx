import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Reading } from '../types'

const history = atom({ plugin: 'token-weather', key: 'history' } as const, [] as Reading[])

const CHART_TURNS = 12
const BARS = '▁▂▃▄▅▆▇█'

type Forecast = { icon: string; word: string; color: string }

const forecastFor = (percent: number): Forecast => {
  if (percent < 25) return { icon: '☀', word: 'Clear', color: 'yellow' }
  if (percent < 50) return { icon: '☁', word: 'Cloudy', color: 'cyan' }
  if (percent < 75) return { icon: '☂', word: 'Showers', color: 'blue' }
  if (percent < 90) return { icon: '☇', word: 'Storm', color: 'magenta' }
  return { icon: '↯', word: 'Compact soon', color: 'red' }
}

const compact = (n: number): string => {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`
  if (abs >= 1000) return `${+(n / 1000).toFixed(1)}k`
  return String(Math.round(n))
}

const chartOf = (readings: Reading[]): string =>
  readings
    .slice(-CHART_TURNS)
    .map(r => {
      const share = r.window > 0 ? Math.min(1, r.used / r.window) : 0
      return BARS[Math.min(BARS.length - 1, Math.floor(share * BARS.length))]
    })
    .join('')

export const register: Register = on => {
  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      const { context } = await $.session.usage()
      if (context.tokens !== undefined && context.window > 0) {
        const reading: Reading = { used: context.tokens, window: context.window }
        await update($, history, prev => [...prev, reading].slice(-CHART_TURNS - 1))
      }
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const readings = await read($, history)
    const latest = readings[readings.length - 1]
    if (e.props.hasSurvey || latest === undefined) return next(e)

    const percent = Math.round((latest.used / latest.window) * 100)
    const { icon, word, color } = forecastFor(percent)
    const previous = readings[readings.length - 2]
    const delta = previous === undefined ? undefined : latest.used - previous.used
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box>
        <Text color={color} bold>
          {icon} {word}
        </Text>
        <Text>
          {' '}
          {percent}% · {compact(latest.used)} / {compact(latest.window)}{' '}
        </Text>
        <Text color={color}>{chartOf(readings)}</Text>
        {delta === undefined ? null : (
          <Text dimColor>
            {' '}
            {delta >= 0 ? '▲ +' : '▼ −'}
            {compact(Math.abs(delta))} last turn
          </Text>
        )}
      </Box>
    )
  })
}
