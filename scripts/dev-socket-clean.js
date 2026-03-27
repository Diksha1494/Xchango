const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const root = process.cwd();
const nextDir = path.join(root, '.next');
const cacheDir = path.join(root, 'node_modules', '.cache');

function safeRemove(targetPath) {
  try {
    fs.rmSync(targetPath, { recursive: true, force: true });
    process.stdout.write(`[clean] removed ${targetPath}\n`);
  } catch (error) {
    process.stdout.write(`[clean] skip ${targetPath}: ${error.message}\n`);
  }
}

safeRemove(nextDir);
safeRemove(cacheDir);

const child = spawn(process.execPath, ['server.js'], {
  stdio: 'inherit',
  cwd: root,
  env: process.env,
});

child.on('exit', (code) => process.exit(code || 0));
