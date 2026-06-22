/**
 * prewarm.js
 * Waits for the Next.js dev server to be ready, then hits every
 * known route so Next.js compiles them all upfront.
 * Run via: npm run dev:fast
 */

const http = require('http');
const { exec } = require('child_process');

const BASE_URL = 'http://localhost:3000';

// All your static (non-dynamic) routes
const ROUTES = [
  '/',
  '/about',
  '/achievements',
  '/admin/ai-test',
  '/arena',
  '/auth/signin',
  '/auth/signup',
  '/auth/forgot-password',
  '/auth/verify-email-prompt',
  '/dashboard/admin',
  '/dashboard/organizer',
  '/dashboard/participant',
  '/debug',
  '/hackathons',
  '/mentors',
  '/notifications',
  '/practice',
  '/profile',
  '/projects',
  '/unauthorized',
];

function fetchRoute(route) {
  return new Promise((resolve) => {
    http.get(`${BASE_URL}${route}`, (res) => {
      process.stdout.write(`  [${res.statusCode}] ${route}\n`);
      res.resume();
      resolve();
    }).on('error', () => {
      process.stdout.write(`  [ERR] ${route}\n`);
      resolve();
    });
  });
}

function waitForServer(retries = 30) {
  return new Promise((resolve, reject) => {
    const tryConnect = (attempt) => {
      if (attempt <= 0) return reject(new Error('Server did not start in time.'));
      http.get(BASE_URL, (res) => {
        res.resume();
        resolve();
      }).on('error', () => {
        process.stdout.write(`\r  Waiting for server... (${retries - attempt + 1}s)`);
        setTimeout(() => tryConnect(attempt - 1), 1000);
      });
    };
    tryConnect(retries);
  });
}

async function main() {
  console.log
  
  console.log('[Prewarm] Waiting for Next.js to be ready...');

  try {
    await waitForServer();


    console.log('  ✓ Server is LIVE!');
    console.log(`  ➜  Local:   ${BASE_URL}`);
   


    exec(`start ${BASE_URL}`);

    console.log('[Prewarm] Pre-compiling all routes in background...\n');
    for (const route of ROUTES) {
      await fetchRoute(route);
    }
    console.log(`\n[Prewarm] Done! All ${ROUTES.length} routes compiled.`);
    console.log(`  ➜  Open your app: ${BASE_URL}\n`);
  } catch (e) {
    console.error('[Prewarm] Error:', e.message);
  }
}

main();
