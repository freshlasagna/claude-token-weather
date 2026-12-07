# token-weather

A Claude Code mod that shows your context window as a weather forecast, in the band above the prompt.

```
☂ Showers 62% · 124k / 200k ▂▃▃▄▅ ▲ +8.1k last turn
```

| Context used | Forecast |
|---|---|
| under 25% | ☀ Clear |
| 25–49% | ☁ Cloudy |
| 50–74% | ☂ Showers |
| 75–89% | ☇ Storm |
| 90% and up | ↯ Compact soon |

The bars show the last 12 turns. The line appears after the first turn finishes.

## Try it

Needs a Claude Code version that supports mods.

```sh
git clone https://github.com/freshlasagna/claude-token-weather
claude --plugin-dir ./claude-token-weather
```
