import type { CommandExample, Finding } from './types';
export declare function inspectCommand(command: CommandExample, rootDir: string, scripts: Record<string, string>): Finding[];
