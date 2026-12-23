#!/usr/bin/env node
/**
 * Static link and fragment check over the exported site in out/. Verifies
 * internal href/src targets exist and hash anchors resolve to real ids.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = 'out';
if (!existsSync(root)) {
  console.error('check:links: out/ is missing; run the build first');
  process.exit(1);
}

function walk(dir, result = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, result);
    else if (entry.name.endsWith('.html')) result.push(full.replace(/\\/g, '/'));
  }
  return result;
}

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function resolveHtml(urlPath) {
  const clean = decode(urlPath).split('?')[0];
  const candidates = clean.endsWith('/')
    ? [path.join(root, clean, 'index.html')]
    : [path.join(root, clean), path.join(root, clean, 'index.html'), path.join(root, `${clean}.html`)];
  return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null;
}

function idsOf(file) {
  const html = readFileSync(file, 'utf8');
  const ids = new Set();
  for (const match of html.matchAll(/\bid="([^"]+)"/g)) ids.add(match[1]);
  for (const match of html.matchAll(/\bname="([^"]+)"/g)) ids.add(match[1]);
  return ids;
}

const htmlFiles = walk(root);
const idCache = new Map();
const fileIds = (file) => {
  if (!idCache.has(file)) idCache.set(file, idsOf(file));
  return idCache.get(file);
};

let refs = 0;
const broken = [];
const missingAnchors = [];

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const sourceRoute = `/${file.replace(/^out\//, '').replace(/index\.html$/, '')}`;
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const raw = match[1].replace(/&amp;/g, '&');
    if (!raw || /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(raw)) continue;
    if (raw.startsWith('#')) {
      refs += 1;
      const target = decode(raw.slice(1));
      if (target && !fileIds(file).has(target)) {
        missingAnchors.push(`${sourceRoute} #${target}`);
      }
      continue;
    }
    if (!raw.startsWith('/')) continue;
    refs += 1;
    const [pathname, hash] = raw.split('#');
    const targetFile = resolveHtml(pathname);
    if (!targetFile) {
      broken.push(`${sourceRoute} -> ${raw}`);
      continue;
    }
    if (hash) {
      const target = decode(hash);
      if (target && !fileIds(targetFile).has(target)) {
        missingAnchors.push(`${sourceRoute} -> ${raw}`);
      }
    }
  }
}

if (broken.length || missingAnchors.length) {
  for (const item of broken.slice(0, 30)) console.error('BROKEN LINK', item);
  for (const item of missingAnchors.slice(0, 30)) console.error('MISSING ANCHOR', item);
  console.error(`check:links failed: ${broken.length} broken links, ${missingAnchors.length} missing anchors`);
  process.exit(1);
}

for (const required of ['rss.xml', 'feed.json', 'sitemap.xml', 'robots.txt', 'sw.js', 'data/benchmarks.json', 'data/source.json']) {
  if (!existsSync(path.join(root, required))) {
    console.error(`check:links: expected static artifact out/${required}`);
    process.exit(1);
  }
}

console.log(`check:links ok: ${htmlFiles.length} HTML files, ${refs} internal references, all anchors resolved`);
