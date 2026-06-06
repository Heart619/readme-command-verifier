import type { Finding, IgnoreRule, VerifierConfig } from './types';
export declare function readConfig(rootDir: string, configPath?: string): VerifierConfig;
export declare function applyIgnores(findings: Finding[], ignoreRules: IgnoreRule[]): Finding[];
