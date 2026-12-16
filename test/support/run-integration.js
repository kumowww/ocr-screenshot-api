const {spawn} = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '../..');
const baseUrl = 'http://127.0.0.1:3000';
const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
  cwd: root,
  stdio: 'inherit',
});

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: root,
      stdio: 'inherit',
    });
    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${args.join(' ')} exited with code ${code}`));
    });
  });
}

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt++) {
    if (server.exitCode !== null) throw new Error('Integration server exited before becoming ready');
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch (_) {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('Integration server did not become ready in 10 seconds');
}

async function main() {
  try {
    await waitForServer();
    await run(['node_modules/@playwright/test/cli.js', 'test']);
    await run(['--test', 'test/api/ocr.test.js']);
  } finally {
    if (server.exitCode === null) {
      server.kill();
      await new Promise((resolve) => server.once('exit', resolve));
    }
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
