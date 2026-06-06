import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface PackageMetadata {
  scripts: Record<string, string>;
}

export function readPackageMetadata(rootDir: string): PackageMetadata {
  const packagePath = join(rootDir, 'package.json');
  if (!existsSync(packagePath)) {
    return { scripts: {} };
  }

  const parsed = JSON.parse(readFileSync(packagePath, 'utf8')) as {
    scripts?: Record<string, unknown>;
  };

  return {
    scripts: Object.fromEntries(
      Object.entries(parsed.scripts ?? {}).filter(([, value]) => typeof value === 'string')
    ) as Record<string, string>
  };
}
