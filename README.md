# README Command Verifier

[![CI](https://github.com/Heart619/readme-command-verifier/actions/workflows/ci.yml/badge.svg)](https://github.com/Heart619/readme-command-verifier/actions/workflows/ci.yml)
[![Dogfood](https://github.com/Heart619/readme-command-verifier/actions/workflows/dogfood.yml/badge.svg)](https://github.com/Heart619/readme-command-verifier/actions/workflows/dogfood.yml)
[![Release](https://img.shields.io/github/v/release/Heart619/readme-command-verifier)](https://github.com/Heart619/readme-command-verifier/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Static checks for README command examples. It helps maintainers catch stale `npm run` scripts and local file references before users copy commands that cannot work.

The verifier parses Markdown and never executes commands.

## Why

README drift is common in small open source projects. A script gets renamed, a helper moves from `scripts/` to `tools/`, and the documented command silently becomes wrong. This project focuses on that narrow failure mode.

## Install

```sh
npm install --save-dev readme-command-verifier
```

## CLI

```sh
npx readme-command-verifier .
npx readme-command-verifier . --format json
npx readme-command-verifier . --config readme-command-verifier.config.json
npx readme-command-verifier . --format markdown --output readme-command-report.md
```

For local development:

```sh
npm run check
node dist/cli.js . --format markdown
```

## GitHub Action

```yaml
name: README commands

on:
  pull_request:
  push:
    branches: [main]

jobs:
  verify-readme:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: Heart619/readme-command-verifier@v0.1.1
        with:
          path: .
          readme: README.md
          format: markdown
```

## What It Checks

- `npm run <script>`, `npm run-script <script>`, `pnpm run <script>`, `bun run <script>`, and `yarn run <script>` commands reference scripts that exist in `package.json`.
- `yarn <script>` is treated as a package script unless it is a known Yarn built-in.
- File-based commands such as `node scripts/build.js`, `python tools/check.py`, `bash scripts/setup.sh`, and `./bin/tool` reference files that exist.
- Shell commands are extracted from shell-like fenced code blocks and inline code.

## Config

Create `readme-command-verifier.config.json` to ignore intentional examples:

```json
{
  "ignore": [
    {
      "ruleId": "missing-package-script",
      "commandIncludes": "generated-docs"
    }
  ]
}
```

Ignore rules can match by `ruleId`, `commandIncludes`, and `reference`. All fields present in a rule must match.

## Output Formats

- `text`: human-readable terminal output.
- `json`: structured report for automation.
- `markdown`: pull request comments, job summaries, or artifacts.

## Exit Codes

- `0`: no errors.
- `1`: README command errors were found.
- `2`: CLI usage or runtime error.

## Development

```sh
npm install
npm test
npm run lint
npm run build
```

## Project Status

This is intentionally small. The current release validates command examples without command execution. Planned work is tracked in [docs/roadmap.md](docs/roadmap.md).
