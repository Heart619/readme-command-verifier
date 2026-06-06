import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Finding, IgnoreRule, VerifierConfig } from './types';

export function readConfig(rootDir: string, configPath?: string): VerifierConfig {
  const resolvedPath = resolve(rootDir, configPath ?? 'readme-command-verifier.config.json');
  if (!existsSync(resolvedPath)) {
    return { ignore: [] };
  }

  const parsed = JSON.parse(readFileSync(resolvedPath, 'utf8')) as Partial<VerifierConfig>;
  return {
    ignore: Array.isArray(parsed.ignore) ? parsed.ignore.filter(isIgnoreRule) : []
  };
}

export function applyIgnores(findings: Finding[], ignoreRules: IgnoreRule[]): Finding[] {
  if (ignoreRules.length === 0) {
    return findings;
  }

  return findings.filter((finding) => !ignoreRules.some((rule) => matchesIgnoreRule(finding, rule)));
}

function matchesIgnoreRule(finding: Finding, rule: IgnoreRule): boolean {
  if (rule.ruleId && rule.ruleId !== finding.ruleId) {
    return false;
  }
  if (rule.commandIncludes && !finding.command?.includes(rule.commandIncludes)) {
    return false;
  }
  if (rule.reference && rule.reference !== finding.reference) {
    return false;
  }

  return Boolean(rule.ruleId || rule.commandIncludes || rule.reference);
}

function isIgnoreRule(value: unknown): value is IgnoreRule {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as IgnoreRule;
  return (
    optionalString(candidate.ruleId) &&
    optionalString(candidate.commandIncludes) &&
    optionalString(candidate.reference)
  );
}

function optionalString(value: unknown): boolean {
  return value === undefined || typeof value === 'string';
}
