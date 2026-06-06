import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { verifyReadme } from '../src/index';

function fixture(): string {
  return mkdtempSync(join(tmpdir(), 'readme-command-verifier-'));
}

describe('verifyReadme', () => {
  test('flags npm scripts that are referenced in README but missing from package.json', () => {
    const root = fixture();
    try {
      writeFileSync(
        join(root, 'package.json'),
        JSON.stringify({ scripts: { test: 'vitest run' } }, null, 2)
      );
      writeFileSync(
        join(root, 'README.md'),
        [
          '# Fixture',
          '',
          '```sh',
          'npm run test',
          'npm run docs',
          '```'
        ].join('\n')
      );

      const report = verifyReadme({ rootDir: root });

      expect(report.summary.errorCount).toBe(1);
      expect(report.findings).toMatchObject([
        {
          ruleId: 'missing-package-script',
          severity: 'error',
          command: 'npm run docs',
          line: 5
        }
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('flags local script files that are referenced by README commands but missing', () => {
    const root = fixture();
    try {
      writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: {} }, null, 2));
      writeFileSync(
        join(root, 'README.md'),
        [
          '# Fixture',
          '',
          '```bash',
          'node scripts/missing.js',
          'python tools/also-missing.py',
          '```'
        ].join('\n')
      );

      const report = verifyReadme({ rootDir: root });

      expect(report.summary.errorCount).toBe(2);
      expect(report.findings.map((finding) => finding.ruleId)).toEqual([
        'missing-command-file',
        'missing-command-file'
      ]);
      expect(report.findings.map((finding) => finding.reference)).toEqual([
        'scripts/missing.js',
        'tools/also-missing.py'
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('reports command counts even when README commands are valid', () => {
    const root = fixture();
    try {
      writeFileSync(
        join(root, 'package.json'),
        JSON.stringify({ scripts: { build: 'tsc -p tsconfig.json' } }, null, 2)
      );
      writeFileSync(join(root, 'README.md'), ['# Fixture', '', '`npm run build`'].join('\n'));

      const report = verifyReadme({ rootDir: root });

      expect(report.summary).toEqual({
        commandCount: 1,
        errorCount: 0,
        warningCount: 0
      });
      expect(report.findings).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('ignores matching findings from config file', () => {
    const root = fixture();
    try {
      writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: {} }, null, 2));
      writeFileSync(
        join(root, 'README.md'),
        ['# Fixture', '', '```sh', 'npm run generated-docs', 'npm run missing', '```'].join('\n')
      );
      writeFileSync(
        join(root, 'readme-command-verifier.config.json'),
        JSON.stringify(
          {
            ignore: [
              {
                ruleId: 'missing-package-script',
                commandIncludes: 'generated-docs'
              }
            ]
          },
          null,
          2
        )
      );

      const report = verifyReadme({ rootDir: root });

      expect(report.summary.errorCount).toBe(1);
      expect(report.findings).toMatchObject([
        {
          ruleId: 'missing-package-script',
          command: 'npm run missing',
          reference: 'missing'
        }
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
