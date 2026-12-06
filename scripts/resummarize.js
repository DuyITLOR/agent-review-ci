#!/usr/bin/env node
// npm run resummarize [-- <dir>]: rebuild <dir>/summary.{json,md} from the per-PR records in
// <dir>/run-*/ (default: results/), without running the gate or calling the model.
// Use it after changing scripts/summarize.js; the numbers come only from the saved records.

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT } from './gate.js';
import { acrossRuns, runMetrics, toMarkdown } from './summarize.js';

const dir = resolve(process.argv[2] ?? join(ROOT, 'results'));
const runDirs = readdirSync(dir)
  .filter((d) => /^run-\d+$/.test(d))
  .sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)));
if (runDirs.length === 0) throw new Error(`no run-*/ directories in ${dir}`);

const perRun = runDirs.map((d) => {
  const files = readdirSync(join(dir, d)).filter((f) => f.endsWith('.json') && !f.startsWith('_'));
  return runMetrics(files.map((f) => JSON.parse(readFileSync(join(dir, d, f), 'utf8'))));
});

const old = existsSync(join(dir, 'summary.json')) ? JSON.parse(readFileSync(join(dir, 'summary.json'), 'utf8')).info : {};
const info = { ...old, runs: runDirs.length, resummarizedAt: new Date().toISOString() };
const summary = acrossRuns(perRun);
writeFileSync(join(dir, 'summary.json'), JSON.stringify({ info, summary }, null, 2) + '\n');
writeFileSync(join(dir, 'summary.md'), toMarkdown(summary, info));
console.log(toMarkdown(summary, info));
