import type { Report, VerifyOptions } from './types';
export type { CommandExample, Finding, OutputFormat, Report, Severity, Summary, VerifyOptions } from './types';
export { renderJson, renderMarkdown, renderText } from './reporters';
export declare function verifyReadme(options: VerifyOptions): Report;
