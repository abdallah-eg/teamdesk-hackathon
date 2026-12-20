#!/usr/bin/env node
/**
 * One command to put TeamDesk in front of a camera: fresh demo data, a
 * production build, and a local server. No VPS, no accounts, no network.
 *
 *   npm install     (once)
 *   npm run demo    (every time you record)
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const port = process.env.PORT || '3000';
const rebuild = process.argv.includes('--build');
const isWindows = process.platform === 'win32';

process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-demo-secret-change-me';
process.env.TEAMDESK_DB = process.env.TEAMDESK_DB || path.join(root, 'data', 'teamdesk.db');

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', env: process.env, shell: isWindows });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log('== 1/3 fresh demo data');
run(process.execPath, [path.join('scripts', 'seed.mjs')]);

const buildId = path.join(root, '.next', 'BUILD_ID');
if (rebuild || !fs.existsSync(buildId)) {
  console.log('== 2/3 production build');
  run(isWindows ? 'npx.cmd' : 'npx', ['next', 'build']);
} else {
  console.log('== 2/3 build already there (pass --build to rebuild)');
}

console.log('');
console.log(`   TeamDesk is up: http://localhost:${port}`);
console.log('   Sign in: abdallah / 1234 (leader)   eman / 2345   adel / 3456');
console.log('   Second team, to show isolation: sara / 1111');
console.log('   Reset the board from the panel on the board page. Ctrl+C to stop.');
console.log('');

// Same entry point as production: server.mjs is the only place that knows the
// real TCP address, so the demo runs behind the same rate limiter.
const server = spawn(process.execPath, [path.join(root, 'server.mjs')], {
  stdio: 'inherit',
  env: { ...process.env, PORT: port },
  shell: false,
});
server.on('exit', (code) => process.exit(code ?? 0));
