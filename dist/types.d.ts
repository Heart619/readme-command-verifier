export type Severity = 'error' | 'warning';
export type OutputFormat = 'text' | 'json' | 'markdown';
export interface VerifyOptions {
    rootDir: string;
    readmePath?: string;
    configPath?: string;
}
export interface CommandExample {
    command: string;
    filePath: string;
    line: number;
    source: 'fence' | 'inline';
}
export interface Finding {
    ruleId: string;
    severity: Severity;
    message: string;
    filePath: string;
    line: number;
    command?: string;
    reference?: string;
}
export interface Summary {
    commandCount: number;
    errorCount: number;
    warningCount: number;
}
export interface Report {
    rootDir: string;
    readmePath: string;
    summary: Summary;
    commands: CommandExample[];
    findings: Finding[];
}
export interface IgnoreRule {
    ruleId?: string;
    commandIncludes?: string;
    reference?: string;
}
export interface VerifierConfig {
    ignore: IgnoreRule[];
}
