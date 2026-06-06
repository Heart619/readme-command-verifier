#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.run = run;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const index_1 = require("./index");
const version = JSON.parse((0, node_fs_1.readFileSync)((0, node_path_1.join)(__dirname, '..', 'package.json'), 'utf8'));
function run(argv, env = process.env) {
    try {
        const options = parseArgs(argv, env);
        const report = (0, index_1.verifyReadme)({
            rootDir: options.rootDir,
            readmePath: options.readmePath,
            configPath: options.configPath
        });
        const rendered = render(report, options.format);
        if (options.output) {
            (0, node_fs_1.writeFileSync)(options.output, rendered);
        }
        else {
            process.stdout.write(rendered);
        }
        if (env.GITHUB_STEP_SUMMARY) {
            (0, node_fs_1.writeFileSync)(env.GITHUB_STEP_SUMMARY, (0, index_1.renderMarkdown)(report), { flag: 'a' });
        }
        return report.summary.errorCount > 0 ? 1 : 0;
    }
    catch (error) {
        process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
        return 2;
    }
}
function parseArgs(argv, env) {
    const options = {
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
function readRequiredValue(argv, index, flag) {
    const value = argv[index];
    if (!value) {
        throw new Error(`Missing value for ${flag}`);
    }
    return value;
}
function parseFormat(value) {
    if (value === 'text' || value === 'json' || value === 'markdown') {
        return value;
    }
    throw new Error(`Unsupported format "${value}". Expected text, json, or markdown.`);
}
function render(report, format) {
    if (format === 'json') {
        return (0, index_1.renderJson)(report);
    }
    if (format === 'markdown') {
        return (0, index_1.renderMarkdown)(report);
    }
    return (0, index_1.renderText)(report);
}
function helpText() {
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
