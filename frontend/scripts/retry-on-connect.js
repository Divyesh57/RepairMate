#!/usr/bin/env node
const { spawn } = require('child_process');
const dns = require('dns');

const argv = process.argv.slice(2);
// allow optional leading -- used in npm scripts
if (argv[0] === '--') argv.shift();

if (argv.length === 0) {
  console.error('Usage: node scripts/retry-on-connect.js -- <command> [args...]');
  console.error('Example: npm run retry -- npm install');
  process.exit(1);
}

const cmd = argv.join(' ');
const CHECK_INTERVAL = 5000; // ms

function isOnline() {
  return new Promise((resolve) => {
    dns.resolve('www.google.com', (err) => {
      resolve(!err);
    });
  });
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

let stopped = false;
process.on('SIGINT', () => {
  stopped = true;
  console.log('\nInterrupted by user. Exiting.');
  process.exit(130);
});

async function runLoop() {
  let attempt = 0;
  while (!stopped) {
    attempt += 1;
    const online = await isOnline();
    if (!online) {
      console.log(`No internet connection detected (attempt ${attempt}). Retrying in ${CHECK_INTERVAL/1000}s...`);
      await sleep(CHECK_INTERVAL);
      continue;
    }

    console.log(`Internet available — running: ${cmd}`);

    // run the command in a shell so complex commands work
    const child = spawn(cmd, { stdio: 'inherit', shell: true });

    const exitCode = await new Promise((resolve) => {
      child.on('exit', (code) => resolve(code));
      child.on('error', (err) => {
        console.error('Failed to start command:', err.message);
        resolve(2);
      });
    });

    if (exitCode === 0) {
      console.log('Command completed successfully. Exiting.');
      process.exit(0);
    }

    console.log(`Command exited with code ${exitCode}. Will wait and retry when connection is available.`);
    await sleep(CHECK_INTERVAL);
  }
}

runLoop();
