"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderText = renderText;
exports.renderJson = renderJson;
exports.renderMarkdown = renderMarkdown;
function renderText(report) {
    const lines = [
        `README Command Verifier`,
        `Path: ${report.readmePath}`,
        `Commands: ${report.summary.commandCount}`,
        `Errors: ${report.summary.errorCount}`,
        `Warnings: ${report.summary.warningCount}`
    ];
    if (report.findings.length > 0) {
        lines.push('', 'Findings:');
        for (const finding of report.findings) {
            lines.push(`- [${finding.severity}] ${finding.ruleId} ${finding.filePath}:${finding.line} ${finding.message}`);
        }
    }
    return `${lines.join('\n')}\n`;
}
function renderJson(report) {
    return `${JSON.stringify(report, null, 2)}\n`;
}
function renderMarkdown(report) {
    const lines = [
        '# README Command Verifier',
        '',
        `- Commands: ${report.summary.commandCount}`,
        `- Errors: ${report.summary.errorCount}`,
        `- Warnings: ${report.summary.warningCount}`,
        ''
    ];
    if (report.findings.length === 0) {
        lines.push('No findings.');
        return `${lines.join('\n')}\n`;
    }
    lines.push('| Severity | Rule | Location | Message |', '| --- | --- | --- | --- |');
    for (const finding of report.findings) {
        lines.push(`| ${finding.severity} | ${finding.ruleId} | ${finding.filePath}:${finding.line} | ${escapeCell(finding.message)} |`);
    }
    return `${lines.join('\n')}\n`;
}
function escapeCell(value) {
    return value.replace(/\|/g, '\\|');
}
