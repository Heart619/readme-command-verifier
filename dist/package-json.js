"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readPackageMetadata = readPackageMetadata;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
function readPackageMetadata(rootDir) {
    const packagePath = (0, node_path_1.join)(rootDir, 'package.json');
    if (!(0, node_fs_1.existsSync)(packagePath)) {
        return { scripts: {} };
    }
    const parsed = JSON.parse((0, node_fs_1.readFileSync)(packagePath, 'utf8'));
    return {
        scripts: Object.fromEntries(Object.entries(parsed.scripts ?? {}).filter(([, value]) => typeof value === 'string'))
    };
}
