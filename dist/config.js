"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readConfig = readConfig;
exports.applyIgnores = applyIgnores;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
function readConfig(rootDir, configPath) {
    const resolvedPath = (0, node_path_1.resolve)(rootDir, configPath ?? 'readme-command-verifier.config.json');
    if (!(0, node_fs_1.existsSync)(resolvedPath)) {
        return { ignore: [] };
    }
    const parsed = JSON.parse((0, node_fs_1.readFileSync)(resolvedPath, 'utf8'));
    return {
        ignore: Array.isArray(parsed.ignore) ? parsed.ignore.filter(isIgnoreRule) : []
    };
}
function applyIgnores(findings, ignoreRules) {
    if (ignoreRules.length === 0) {
        return findings;
    }
    return findings.filter((finding) => !ignoreRules.some((rule) => matchesIgnoreRule(finding, rule)));
}
function matchesIgnoreRule(finding, rule) {
    if (rule.ruleId && rule.ruleId !== finding.ruleId) {
        return false;
    }
    if (rule.commandIncludes && !finding.command?.includes(rule.commandIncludes)) {
        return false;
    }
    if (rule.reference && rule.reference !== finding.reference) {
        return false;
    }
    return Boolean(rule.ruleId || rule.commandIncludes || rule.reference);
}
function isIgnoreRule(value) {
    if (!value || typeof value !== 'object') {
        return false;
    }
    const candidate = value;
    return (optionalString(candidate.ruleId) &&
        optionalString(candidate.commandIncludes) &&
        optionalString(candidate.reference));
}
function optionalString(value) {
    return value === undefined || typeof value === 'string';
}
