"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderText = exports.renderMarkdown = exports.renderJson = void 0;
exports.verifyReadme = verifyReadme;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const config_1 = require("./config");
const inspectors_1 = require("./inspectors");
const markdown_1 = require("./markdown");
const package_json_1 = require("./package-json");
var reporters_1 = require("./reporters");
Object.defineProperty(exports, "renderJson", { enumerable: true, get: function () { return reporters_1.renderJson; } });
Object.defineProperty(exports, "renderMarkdown", { enumerable: true, get: function () { return reporters_1.renderMarkdown; } });
Object.defineProperty(exports, "renderText", { enumerable: true, get: function () { return reporters_1.renderText; } });
function verifyReadme(options) {
    const rootDir = (0, node_path_1.resolve)(options.rootDir);
    const readmePath = (0, node_path_1.resolve)(rootDir, options.readmePath ?? 'README.md');
    const findings = [];
    if (!(0, node_fs_1.existsSync)(readmePath)) {
        findings.push({
            ruleId: 'missing-readme',
            severity: 'error',
            message: 'README file was not found.',
            filePath: readmePath,
            line: 1
        });
        return toReport(rootDir, readmePath, [], findings);
    }
    const markdown = (0, node_fs_1.readFileSync)(readmePath, 'utf8');
    const commands = (0, markdown_1.extractCommands)(markdown, readmePath);
    const metadata = (0, package_json_1.readPackageMetadata)(rootDir);
    for (const command of commands) {
        findings.push(...(0, inspectors_1.inspectCommand)(command, rootDir, metadata.scripts));
    }
    const config = (0, config_1.readConfig)(rootDir, options.configPath);
    return toReport(rootDir, readmePath, commands, (0, config_1.applyIgnores)(findings, config.ignore));
}
function toReport(rootDir, readmePath, commands, findings) {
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
