import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

await copyFile('public/404.html', 'out/404.html');
await writeFile('out/.nojekyll', '');

// Machine-readable snapshots for clients, bots and other sites. `source.json`
// is also read by the hourly refresh workflow to detect core changes.
const dataFiles = [
  'source.json',
  'benchmarks.json',
  'plugins.json',
  'feature-matrix.json',
  'commands.json',
  'changelog.json',
  'release.json',
];
await mkdir(path.join('out', 'data'), { recursive: true });
for (const file of dataFiles) {
  await copyFile(path.join('content', 'data', file), path.join('out', 'data', file));
}

console.log(
  `postbuild: custom 404.html, .nojekyll and ${dataFiles.length} data snapshots copied to out/`,
);
