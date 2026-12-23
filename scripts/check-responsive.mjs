#!/usr/bin/env node
/**
 * Dependency-free responsive smoke test over the static export in out/.
 * Serves out/ locally and drives a headless Chrome through CDP, checking
 * every page at 320, 390 and 768 px for horizontal overflow.
 *
 * Set CHROME_PATH to an explicit browser binary if auto-detection fails.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve('out');
if (!existsSync(root)) {
  console.error('check:responsive: out/ is missing; run the build first');
  process.exit(1);
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    const result = spawnSync('which', [name], { encoding: 'utf8' });
    if (result.status === 0 && result.stdout.trim()) return result.stdout.trim();
  }
  return null;
}

function walkHtml(dir, result = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, result);
    else if (entry.name === 'index.html') result.push(full.replace(/\\/g, '/'));
  }
  return result;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function startServer() {
  const server = http.createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400).end('bad request');
      return;
    }
    let relative = pathname.replace(/^\/+/, '');
    if (pathname.endsWith('/')) relative += 'index.html';
    let file = path.join(root, relative);
    if (!existsSync(file) || statSync(file).isDirectory()) {
      const alt = path.join(root, relative, 'index.html');
      file = existsSync(alt) ? alt : file;
    }
    if (!existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
      return;
    }
    response.writeHead(200, {
      'content-type': mime[path.extname(file)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    response.end(readFileSync(file));
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function main() {
  const chromePath = findChrome();
  if (!chromePath) {
    console.warn('check:responsive: no Chrome/Chromium found; skipping (set CHROME_PATH to enable)');
    return;
  }

  const routes = [
    ...new Set(
      walkHtml(root)
        .map((file) => path.relative(root, file).replace(/\\/g, '/'))
        .filter((file) => /^(ru|en)\//.test(file) && !file.includes('/404'))
        .map((file) => `/${file.replace(/\/index\.html$/, '')}/`),
    ),
  ].sort();

  const server = await startServer();
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const debugPort = await freePort();
  const profile = mkdtempSync(path.join(os.tmpdir(), 'chunkwake-chrome-'));
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'ignore'] },
  );

  let ws;
  const cleanup = () => {
    try {
      ws?.close();
    } catch {}
    try {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        chrome.kill('SIGKILL');
      }
    } catch {}
    server.close();
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {}
  };

  try {
    let version = null;
    for (let attempt = 0; attempt < 100 && !version; attempt += 1) {
      try {
        const response = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
        if (response.ok) version = await response.json();
      } catch {
        await sleep(100);
      }
    }
    if (!version) throw new Error('Chrome did not expose the DevTools endpoint');

    ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });

    let nextId = 0;
    const pending = new Map();
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id && pending.has(message.id)) {
        const { resolve, reject } = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) reject(new Error(JSON.stringify(message.error)));
        else resolve(message.result);
      }
    };
    const send = (method, params = {}, sessionId) =>
      new Promise((resolve, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
      });

    const widths = [320, 390, 768];
    const failures = [];
    let checked = 0;

    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

    for (const width of widths) {
      await send(
        'Emulation.setDeviceMetricsOverride',
        { width, height: 844, deviceScaleFactor: 1, mobile: true },
        sessionId,
      );
      await send('Emulation.setTouchEmulationEnabled', { enabled: true }, sessionId);
      await send('Page.enable', {}, sessionId);

      for (const route of routes) {
        await send('Page.navigate', { url: `${baseUrl}${route}` }, sessionId);
        await sleep(140);
        for (let attempt = 0; attempt < 80; attempt += 1) {
          const state = await send(
            'Runtime.evaluate',
            { expression: 'document.readyState', returnByValue: true },
            sessionId,
          );
          if (state.result?.value === 'complete') break;
          await sleep(50);
        }
        await sleep(80);

        const result = await send(
          'Runtime.evaluate',
          {
            expression: `(() => {
              const W = ${width};
              const iw = window.innerWidth;
              const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
              const bad = [];
              if (sw > W + 1 || iw > W + 1) {
                for (const el of document.querySelectorAll('body *')) {
                  const r = el.getBoundingClientRect();
                  if (r.width <= 0 || r.right <= W + 1) continue;
                  const cs = getComputedStyle(el);
                  if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') continue;
                  let parent = el.parentElement;
                  let inScroller = false;
                  while (parent && parent !== document.body) {
                    const pcs = getComputedStyle(parent);
                    if (['auto', 'scroll', 'hidden'].includes(pcs.overflowX) && parent.getBoundingClientRect().width <= W + 1) {
                      inScroller = true;
                      break;
                    }
                    parent = parent.parentElement;
                  }
                  if (inScroller) continue;
                  const cls = typeof el.className === 'string'
                    ? el.className.split(/\\s+/).filter(Boolean).slice(0, 2).join('.')
                    : '';
                  bad.push(el.tagName.toLowerCase() + (cls ? '.' + cls : '') + ':' + Math.round(r.right));
                }
              }
              return JSON.stringify({ iw, sw, bad: [...new Set(bad)].slice(0, 6) });
            })()`,
            returnByValue: true,
          },
          sessionId,
        );
        const data = JSON.parse(result.result.value);
        checked += 1;
        if (data.iw > width + 1 || data.sw > width + 1) {
          failures.push({ route, width, ...data });
        }
      }
    }

    await send('Target.closeTarget', { targetId });

    if (failures.length > 0) {
      for (const failure of failures) {
        console.error(
          `OVERFLOW ${failure.route} @${failure.width}px: innerWidth=${failure.iw} scrollWidth=${failure.sw} ${failure.bad.join(', ')}`,
        );
      }
      console.error(`check:responsive failed: ${failures.length} of ${checked} page checks overflow`);
      process.exitCode = 1;
      return;
    }

    console.log(
      `check:responsive ok: ${routes.length} routes x ${widths.length} widths (${checked} checks), no horizontal overflow`,
    );
  } finally {
    cleanup();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
