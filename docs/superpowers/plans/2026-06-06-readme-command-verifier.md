# README Command Verifier Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static README command verifier with CLI, GitHub Action metadata, tests, and project documentation.

**Architecture:** Markdown extraction produces command examples. Focused inspectors validate package scripts and local file references. Renderers provide text, JSON, and Markdown outputs for terminal and CI use.

**Tech Stack:** TypeScript, Node.js, Vitest, ESLint, GitHub Actions.

---

### Task 1: Core Verifier

**Files:**
- Create: `src/markdown.ts`
- Create: `src/inspectors.ts`
- Create: `src/index.ts`
- Test: `tests/verifier.test.ts`

- [x] Write failing tests for missing package scripts and missing local command files.
- [x] Implement Markdown command extraction and inspectors.
- [x] Run `npm test`.

### Task 2: CLI And Reports

**Files:**
- Create: `src/cli.ts`
- Create: `src/reporters.ts`

- [x] Add text, JSON, and Markdown renderers.
- [x] Add CLI argument parsing for path, README, format, output, help, and version.
- [x] Run `npm run build`.

### Task 3: Maintainer Surface

**Files:**
- Create: `README.md`
- Create: `action.yml`
- Create: `.github/workflows/ci.yml`
- Create: `.github/ISSUE_TEMPLATE/*`
- Create: `.github/pull_request_template.md`

- [x] Document usage, scope, and non-goals.
- [x] Add CI and GitHub Action metadata.
- [x] Run `npm run check`.
