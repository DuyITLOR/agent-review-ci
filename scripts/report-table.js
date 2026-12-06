#!/usr/bin/env node
// The results table in REPORT.md is generated from results/summary.json, never typed by hand.
//
//   npm run report-table            print the table
//   npm run report-table -- --write replace the block between the markers in REPORT.md
//   npm run verify-report           fail if REPORT.md's block differs from the generated one
//
// Markers in REPORT.md: <!-- results:start --> ... <!-- results:end -->
// Converted cost uses the Standard price from SOURCES.md (USD 0.30 in, 2.50 out per 1M tokens);
// the free tier bill is 0.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './gate.js';

const USD_IN = 0.3;
const USD_OUT = 2.5;
const START = '<!-- results:start -->';
const END = '<!-- results:end -->';

const { info, summary: s } = JSON.parse(readFileSync(join(ROOT, 'results/summary.json'), 'utf8'));
const n = (x, d = 1) => (Number.isInteger(x) ? String(x) : x.toFixed(d));
const range = (k, d = 1, unit = '') => {
  const { median, min, max } = s[k];
  const u = unit ? ` ${unit}` : '';
  return min === max ? `${n(median, d)}${u}` : `${n(median, d)}${u} [${n(min, d)}–${n(max, d)}]`;
};
const of = (k, total) => {
  const { median, min, max } = s[k];
  const c = (p) => Math.round((p / 100) * total);
  const r = min === max ? `${c(median)}/${total}` : `${c(median)}/${total} [${c(min)}–${c(max)}]`;
  return `${r} · ${range(k, 0, '%')}`;
};
const conv = (inTok, outTok) => (inTok * USD_IN + outTok * USD_OUT) / 1e6;
const usdMed = conv(s.agentInTokPerPr.median, s.agentOutTokPerPr.median);

const rows = [
  ['Baseline gate (tests) catches, of 20 bugs', of('testsCatchPct', 20)],
  ['Reviewer catches, of the 10 bugs the tests miss', of('agentCatchOnMissedPct', 10)],
  ['Reviewer catches, of all 20 bugs', of('agentCatchAllBugsPct', 20)],
  ['Gate with reviewer catches, of 20 bugs', of('gateWithAgentCatchPct', 20)],
  ['False alarms, of 10 clean PRs', of('falseAlarmPct', 10)],
  ['Bug PRs blocked for the wrong line', range('blocksWithoutOnTargetFinding', 0)],
  ['Findings quoting a line not in the diff (per run)', range('inventedFindings', 0)],
  ['Replies that were not valid JSON (per run)', range('parseErrors', 0)],
  ['Baseline gate time per PR', range('baselineSecPerPr', 1, 's')],
  ['Added reviewer time per PR', range('agentSecPerPr', 1, 's')],
  ['Reviewer tokens per PR, in / out', `${n(s.agentInTokPerPr.median, 0)} / ${n(s.agentOutTokPerPr.median, 0)}`],
  ['Added cost per PR: billed (free tier) / at Standard price', `0 USD / ${usdMed.toFixed(5)} USD`],
];

const table = [
  `Model \`${info.model}\`, temperature ${info.temperature}, ${info.runs} runs × ${info.patches} PRs. Median [min–max] across runs; one value when every run agreed.`,
  '',
  '| Metric | Result |',
  '|---|---|',
  ...rows.map(([a, b]) => `| ${a} | ${b} |`),
].join('\n');

const args = process.argv.slice(2);
const reportPath = join(ROOT, 'REPORT.md');
const report = readFileSync(reportPath, 'utf8');
const i = report.indexOf(START);
const j = report.indexOf(END);

if (args.includes('--write') || args.includes('--verify')) {
  if (i === -1 || j === -1) throw new Error(`REPORT.md has no ${START} … ${END} block`);
  const current = report.slice(i + START.length, j).trim();
  if (args.includes('--verify')) {
    if (current !== table.trim()) {
      console.error('REPORT.md results table differs from results/summary.json. Run: npm run report-table -- --write');
      process.exit(1);
    }
    console.log('REPORT.md results table matches results/summary.json.');
  } else {
    writeFileSync(reportPath, `${report.slice(0, i + START.length)}\n${table}\n${report.slice(j)}`);
    console.log('REPORT.md results table updated.');
  }
} else {
  console.log(table);
}
