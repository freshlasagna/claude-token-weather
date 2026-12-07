export type Reading = { used: number; window: number }

declare module 'claude-code' {
  interface PluginState {
    'token-weather': { history: Reading[] }
  }
}
