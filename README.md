# SolarScope

Estimate annual solar production from a few days of measured energy output.

## Development

```bash
bun install
bun run dev
```

## Build

```bash
bun run build        # local / root deployment
bun run build:pages  # GitHub Pages (/solar-scope/ base path)
```

## GitHub Pages

The site deploys automatically on push to `main` via GitHub Actions.

Live URL: **https://leberkaassemmel.github.io/solar-scope/**

First-time setup in the GitHub repo:

1. Go to **Settings → Pages**
2. Set **Source** to **GitHub Actions**
