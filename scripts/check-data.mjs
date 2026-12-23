#!/usr/bin/env node
/**
 * Fast data checks for the committed content/data snapshots. Runs in CI and
 * catches feature-matrix rows leaking from appendices or totals drifting.
 */
import { readFile } from 'node:fs/promises';
import { parseFeatureMatrix, validateFeatureMatrix } from './sync-feature-matrix.mjs';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

// Parser fixture: feature rows are parsed, an appendix table with another
// header under its own `##` heading is ignored.
const fixture = `# Matrix

## Features

| Фича | Статус | Этап | Заметка |
|---|---|---|---|
| Готово | готово | M7 | note |
| Частично | частично | M7 | note |
| Неизвестно | ??? | M7 | note |

## Plugin run log

| Что | Состояние | Где подробно |
|---|---|---|
| Plugin gate | 100/100 | gate.md |
| Old check | 83/83 | gate.md |
`;
const parsed = parseFeatureMatrix(fixture);
validateFeatureMatrix(parsed);
assert(parsed.totals.total === 3, `fixture total should be 3, got ${parsed.totals.total}`);
assert(parsed.totals.ready === 1 && parsed.totals.partial === 1 && parsed.totals.unknown === 1, 'fixture status totals');
assert(parsed.sections.length === 1 && parsed.sections[0].title === 'Features', 'fixture should drop appendix sections');

const matrix = JSON.parse(await readFile('content/data/feature-matrix.json', 'utf8'));
validateFeatureMatrix(matrix);
assert(matrix.sections.length > 0, 'feature matrix has no sections');
assert(matrix.totals.total > 100, `feature matrix suspiciously small: ${matrix.totals.total} rows`);
assert(matrix.totals.unknown === 0, `feature matrix has ${matrix.totals.unknown} unknown statuses; fix the parser/status map`);
assert(
  !matrix.sections.some((section) => /итог живых прогонов/i.test(section.title)),
  `feature matrix contains an appendix section: ${matrix.sections.map((section) => section.title).join(' | ')}`,
);

const plugins = JSON.parse(await readFile('content/data/plugins.json', 'utf8'));
if (plugins.gate) {
  assert(plugins.gate.enabled === plugins.gate.total, 'plugin gate enabled count does not match total');
  assert(plugins.gate.enabled > 0, 'plugin gate has zero enabled plugins');
}
assert(Array.isArray(plugins.plugins) && plugins.plugins.length > 0, 'plugins list is empty');

const benchmarks = JSON.parse(await readFile('content/data/benchmarks.json', 'utf8'));
assert(benchmarks.ab?.scenarios?.length > 0, 'benchmarks A/B scenarios missing');
assert(benchmarks.lab?.scenarios?.length > 0, 'benchmarks lab scenarios missing');

console.log(
  `check:data ok: matrix ${matrix.totals.ready}/${matrix.totals.partial}/${matrix.totals.missing} of ${matrix.totals.total}, ${plugins.plugins.length} plugins`,
);
