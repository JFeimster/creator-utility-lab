import { spawnSync } from 'node:child_process';
import { env } from 'node:process';
const bin = process.platform === 'win32' ? 'eslint.cmd' : 'eslint';
const result = spawnSync(bin, ['.'], { stdio: 'inherit', shell: process.platform === 'win32', env: { ...env, ESLINT_USE_FLAT_CONFIG: 'false' } });
process.exit(result.status ?? 1);
