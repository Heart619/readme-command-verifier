"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractCommands = extractCommands;
const shellFenceLanguages = new Set([
    '',
    'bash',
    'cmd',
    'console',
    'powershell',
    'ps1',
    'sh',
    'shell',
    'terminal',
    'zsh'
]);
const commandPrefixes = [
    'bun ',
    'npx ',
    'npm ',
    'pnpm ',
    'yarn ',
    'node ',
    'python ',
    'python3 ',
    'tsx ',
    'ts-node ',
    'bash ',
    'sh ',
    './',
    '../'
];
function extractCommands(markdown, filePath) {
    const commands = [];
    const lines = markdown.split(/\r?\n/);
    let inShellFence = false;
    lines.forEach((line, index) => {
        const lineNumber = index + 1;
        const fence = line.match(/^\s*```\s*([A-Za-z0-9_-]*)/);
        if (fence) {
            const language = (fence[1] ?? '').toLowerCase();
            inShellFence = !inShellFence && shellFenceLanguages.has(language);
            if (!inShellFence && line.trim().startsWith('```')) {
                inShellFence = false;
            }
            return;
        }
        if (inShellFence) {
            const command = normalizeCommand(line);
            if (command) {
                commands.push({ command, filePath, line: lineNumber, source: 'fence' });
            }
            return;
        }
        for (const inline of line.matchAll(/`([^`\n]+)`/g)) {
            const command = normalizeCommand(inline[1] ?? '');
            if (command && looksLikeCommand(command)) {
                commands.push({ command, filePath, line: lineNumber, source: 'inline' });
            }
        }
    });
    return commands;
}
function normalizeCommand(value) {
    let command = value.trim();
    command = command.replace(/^\$\s+/, '');
    command = command.replace(/^>\s+/, '');
    command = command.replace(/^PS>\s+/i, '');
    if (!command || command.startsWith('#') || command.startsWith('//')) {
        return undefined;
    }
    return command;
}
function looksLikeCommand(command) {
    return commandPrefixes.some((prefix) => command.startsWith(prefix));
}
