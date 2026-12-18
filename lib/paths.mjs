import { fileURLToPath } from 'node:url';
import path from 'node:path';

/** Absolute path of the engine root (the folder containing SKILL.md). */
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const toPosix = (p) => p.split(path.sep).join('/');

export const rootPath = (...parts) => path.join(ROOT, ...parts);
