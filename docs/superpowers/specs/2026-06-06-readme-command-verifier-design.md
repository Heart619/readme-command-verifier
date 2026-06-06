# README Command Verifier Design

## Assumptions

- The first release should be static-only and must not execute commands from Markdown.
- The highest-value checks are stale package scripts and missing local helper files.
- The CLI should be useful locally and as a GitHub Action without additional services.

## Approach

The verifier reads a README file, extracts shell-like commands from fenced blocks and inline code, then applies small inspectors. Inspectors are independent functions that return findings. Renderers turn the same report into text, JSON, or Markdown.

## Boundaries

The project does not validate command semantics beyond script and file references. It intentionally avoids shell execution, network access, package installation, or project-specific setup inference.

## Verification

Vitest covers parser and inspector behavior. CI runs tests, lint, TypeScript build, and a CLI smoke test.
