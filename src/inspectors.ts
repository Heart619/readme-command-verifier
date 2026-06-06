import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { CommandExample, Finding } from './types';

const yarnBuiltIns = new Set([
  'add',
  'audit',
  'config',
  'dlx',
  'exec',
  'global',
  'help',
  'init',
  'install',
  'link',
  'node',
  'remove',
  'set',
  'upgrade',
  'why'
]);

const fileRunners = new Set(['node', 'python', 'python3', 'tsx', 'ts-node', 'bash', 'sh']);

export function inspectCommand(
  command: CommandExample,
  rootDir: string,
  scripts: Record<string, string>
): Finding[] {
  const findings: Finding[] = [];
  const missingScript = findReferencedScript(command.command, scripts);
  if (missingScript) {
    findings.push({
      ruleId: 'missing-package-script',
      severity: 'error',
      message: `README command references missing package script "${missingScript}".`,
      filePath: command.filePath,
      line: command.line,
      command: command.command,
      reference: missingScript
    });
  }

  const missingFile = findMissingCommandFile(command.command, rootDir);
  if (missingFile) {
    findings.push({
      ruleId: 'missing-command-file',
      severity: 'error',
      message: `README command references missing local file "${missingFile}".`,
      filePath: command.filePath,
      line: command.line,
      command: command.command,
      reference: missingFile
    });
  }

  return findings;
}

function findReferencedScript(command: string, scripts: Record<string, string>): string | undefined {
  const tokens = tokenize(command);
  const [runner, subcommand, script] = tokens;

  if ((runner === 'npm' || runner === 'pnpm') && (subcommand === 'run' || subcommand === 'run-script')) {
    return script && scripts[script] === undefined ? script : undefined;
  }

  if (runner === 'bun' && subcommand === 'run') {
    return script && scripts[script] === undefined ? script : undefined;
  }

  if (runner === 'yarn' && subcommand === 'run') {
    return script && scripts[script] === undefined ? script : undefined;
  }

  if (runner === 'yarn' && subcommand && !yarnBuiltIns.has(subcommand)) {
    return scripts[subcommand] === undefined ? subcommand : undefined;
  }

  return undefined;
}

function findMissingCommandFile(command: string, rootDir: string): string | undefined {
  const tokens = tokenize(command);
  const runner = tokens[0];

  if (runner && fileRunners.has(runner)) {
    const reference = tokens.slice(1).find((token) => !token.startsWith('-'));
    if (reference && isLocalPath(reference) && !existsSync(join(rootDir, reference))) {
      return reference;
    }
  }

  if (runner && isLocalPath(runner) && !existsSync(join(rootDir, runner))) {
    return runner;
  }

  return undefined;
}

function tokenize(command: string): string[] {
  return (command.match(/"[^"]+"|'[^']+'|\S+/g) ?? []).map((token) =>
    token.replace(/^['"]|['"]$/g, '').replace(/[),.;:]$/g, '')
  );
}

function isLocalPath(value: string): boolean {
  return (
    value.startsWith('./') ||
    value.startsWith('../') ||
    value.startsWith('scripts/') ||
    value.startsWith('tools/') ||
    value.startsWith('bin/') ||
    value.includes('/')
  );
}
