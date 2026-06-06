#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderJson, renderMarkdown, renderText, verifyReadme } from './index';
import type { OutputFormat } from './types';

interface CliOptions {
  rootDir: string;
  readmePath?: string;
  configPath?: string;
  format: OutputFormat;
  output?: string;
}

const version = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as {
  version: string;
};

export function run(argv: string[], env: NodeJS.ProcessEnv = process.env): number {
  try {
    const options = parseArgs(argv, env);
    const report = verifyReadme({
      rootDir: options.rootDir,
      readmePath: options.readmePath,
      configPath: options.configPath
    });
    const rendered = render(report, options.format);

    if (options.output) {
      writeFileSync(options.output, rendered);
    } else {
      process.stdout.write(rendered);
    }

    if (env.GITHUB_STEP_SUMMARY) {
      writeFileSync(env.GITHUB_STEP_SUMMARY, renderMarkdown(report), { flag: 'a' });
    }

    return report.summary.errorCount > 0 ? 1 : 0;
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 2;
  }
}

function parseArgs(argv: string[], env: NodeJS.ProcessEnv): CliOptions {
  const options: CliOptions = {
    rootDir: env.INPUT_PATH || process.cwd(),
    readmePath: env.INPUT_README || undefined,
    configPath: env.INPUT_CONFIG || undefined,
    format: parseFormat(env.INPUT_FORMAT || 'text')
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      process.stdout.write(helpText());
      process.exit(0);
    }
    if (arg === '--version' || arg === '-v') {
      process.stdout.write(`${version.version}\n`);
      process.exit(0);
    }
    if (arg === '--readme') {
      options.readmePath = readRequiredValue(argv, (index += 1), '--readme');
      continue;
    }
    if (arg === '--format') {
      options.format = parseFormat(readRequiredValue(argv, (index += 1), '--format'));
      continue;
    }
    if (arg === '--config') {
      options.configPath = readRequiredValue(argv, (index += 1), '--config');
      continue;
    }
    if (arg === '--output') {
      options.output = readRequiredValue(argv, (index += 1), '--output');
      continue;
    }
    if (arg?.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    }
    options.rootDir = arg ?? options.rootDir;
  }

  return options;
}

function readRequiredValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (!value) {
    throw new Error(`Missing value for ${flag}`);
  }
  return value;
}

function parseFormat(value: string): OutputFormat {
  if (value === 'text' || value === 'json' || value === 'markdown') {
    return value;
  }
  throw new Error(`Unsupported format "${value}". Expected text, json, or markdown.`);
}

function render(report: ReturnType<typeof verifyReadme>, format: OutputFormat): string {
  if (format === 'json') {
    return renderJson(report);
  }
  if (format === 'markdown') {
    return renderMarkdown(report);
  }
  return renderText(report);
}

function helpText(): string {
  return [
    'Usage: readme-command-verifier [path] [--readme README.md] [--config config.json] [--format text|json|markdown] [--output file]',
    '',
    'Static checks for README command examples. Commands are parsed, not executed.',
    ''
  ].join('\n');
}

if (require.main === module) {
  process.exitCode = run(process.argv.slice(2));
}
