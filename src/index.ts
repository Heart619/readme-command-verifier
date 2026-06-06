import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { applyIgnores, readConfig } from './config';
import { inspectCommand } from './inspectors';
import { extractCommands } from './markdown';
import { readPackageMetadata } from './package-json';
import type { Finding, Report, VerifyOptions } from './types';

export type {
  CommandExample,
  Finding,
  OutputFormat,
  Report,
  Severity,
  Summary,
  VerifyOptions
} from './types';
export { renderJson, renderMarkdown, renderText } from './reporters';

export function verifyReadme(options: VerifyOptions): Report {
  const rootDir = resolve(options.rootDir);
  const readmePath = resolve(rootDir, options.readmePath ?? 'README.md');
  const findings: Finding[] = [];

  if (!existsSync(readmePath)) {
    findings.push({
      ruleId: 'missing-readme',
      severity: 'error',
      message: 'README file was not found.',
      filePath: readmePath,
      line: 1
    });

    return toReport(rootDir, readmePath, [], findings);
  }

  const markdown = readFileSync(readmePath, 'utf8');
  const commands = extractCommands(markdown, readmePath);
  const metadata = readPackageMetadata(rootDir);

  for (const command of commands) {
    findings.push(...inspectCommand(command, rootDir, metadata.scripts));
  }

  const config = readConfig(rootDir, options.configPath);

  return toReport(rootDir, readmePath, commands, applyIgnores(findings, config.ignore));
}

function toReport(
  rootDir: string,
  readmePath: string,
  commands: Report['commands'],
  findings: Finding[]
): Report {
  return {
    rootDir,
    readmePath,
    commands,
    findings,
    summary: {
      commandCount: commands.length,
      errorCount: findings.filter((finding) => finding.severity === 'error').length,
      warningCount: findings.filter((finding) => finding.severity === 'warning').length
    }
  };
}
