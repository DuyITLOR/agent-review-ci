#!/usr/bin/env node
// npm run review -- <base-ref>
// The reviewer as a CI step: review `git diff <base-ref>...HEAD -- app/` and write
//   review.json  a pull-request review: a summary plus one comment on each line a finding quotes
//   review.md    the same as one plain comment (fallback when inline comments cannot be posted)
// The workflow posts review.json with the GitHub API. The step exits 1 if the reviewer blocks.
//
// The reviewer, prompt and parsing are the ones the measurement scores (reviewer/index.js).
// The contract it reads is every file in app/docs/contract/, so a PR that adds an endpoint can
// add its contract too; for the measured corpus that is the single file publish.md.
//
// Gate behaviour:
// - Fail-open: no reviewer configured, an API error, or a reply that is not valid JSON never
//   blocks. The test job is the deterministic gate; this step only adds to it.
// - REVIEWER_MODE=warn: comment the findings, never fail the job (calibration).
// - REVIEWER_MAX_DIFF_LINES (default 1500): a larger diff is not reviewed, and says so.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { config, review } from '../reviewer/index.js';
import { ROOT, APP } from './gate.js';

const base = process.argv[2] ?? 'origin/main';
const WARN = process.env.REVIEWER_MODE === 'warn';
const MAX_LINES = Number(process.env.REVIEWER_MAX_DIFF_LINES ?? 1500);
const FOOT = '<sub>🤖 agent-review · an LLM reading the diff and the contract, not a human review</sub>';

function done(summary, comments, code) {
  const body = `### 🤖 Agent review\n\n${summary}\n\n${FOOT}`;
  writeFileSync('review.json', JSON.stringify({ event: 'COMMENT', body, comments }, null, 2));
  const inline = comments.map((c) => `**\`${c.path}:${c.line}\`**\n\n${c.body}`).join('\n\n---\n\n');
  writeFileSync('review.md', inline ? `${body}\n\n---\n\n${inline}\n` : `${body}\n`);
  console.log(summary);
  process.exit(WARN ? 0 : code);
}

const diff = execFileSync('git', ['diff', '--relative=app', `${base}...HEAD`, '--', 'app/'], {
  cwd: ROOT,
  encoding: 'utf8',
});
if (!diff.trim()) done('No change under `app/`. Nothing to review.', [], 0);

const nLines = diff.split('\n').length;
if (nLines > MAX_LINES) {
  done(`Diff has ${nLines} lines, over REVIEWER_MAX_DIFF_LINES=${MAX_LINES}: not reviewed.`, [], 0);
}

const cfg = config();
if (!cfg.provider || !cfg.model) {
  done('No reviewer configured (REVIEWER_PROVIDER / REVIEWER_MODEL): skipped, not blocking.', [], 0);
}

const contractDir = join(APP, 'docs/contract');
const contract = readdirSync(contractDir)
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((f) => readFileSync(join(contractDir, f), 'utf8'))
  .join('\n\n---\n\n');

let r;
try {
  r = await review({ diff, contract });
} catch (e) {
  done(`⚠️ Reviewer failed: ${e.message.slice(0, 300)}\n\nSkipped, not blocking.`, [], 0);
}

// Every changed line of the diff with its file and its line number on the side it lives on:
// added lines on the new file (RIGHT), removed lines on the old file (LEFT).
function changedLines(text) {
  const out = [];
  let file = null;
  let oldNo = 0;
  let newNo = 0;
  for (const line of text.split('\n')) {
    if (line.startsWith('+++ ')) {
      file = line.slice(4).replace(/^b\//, '');
      continue;
    }
    if (line.startsWith('--- ') || line.startsWith('diff ') || line.startsWith('index ')) continue;
    const h = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (h) {
      oldNo = Number(h[1]);
      newNo = Number(h[2]);
      continue;
    }
    if (!file) continue;
    if (line.startsWith('+')) out.push({ file, side: 'RIGHT', line: newNo++, text: line.slice(1) });
    else if (line.startsWith('-')) out.push({ file, side: 'LEFT', line: oldNo++, text: line.slice(1) });
    else if (line.startsWith(' ')) {
      oldNo++;
      newNo++;
    }
  }
  return out;
}

const norm = (s) => String(s ?? '').replace(/^[+-]/, '').trim();
const lines = changedLines(diff);
const locate = (f) => {
  const q = norm(f.quote);
  if (!q) return null;
  const sameFile = lines.filter((l) => !f.file || l.file === f.file || l.file.endsWith(f.file));
  return (
    sameFile.find((l) => norm(l.text) === q) ??
    sameFile.find((l) => norm(l.text).includes(q) || q.includes(norm(l.text))) ??
    null
  );
};

// The rule text starts with one of the prompt's 7 class names; keep that as the tag.
const tag = (rule) => {
  const name = String(rule ?? '').split(/[:.]/)[0].trim();
  return name ? name.toLowerCase() : 'contract';
};
const severity = r.block ? '🔴 **HIGH**' : '🟡 **NOTE**';
const commentBody = (f) =>
  [
    `${severity} [${tag(f.rule)}]: ${String(f.reason ?? '').trim()}`,
    '',
    `📜 **Contract:** ${String(f.rule ?? '').trim()}`,
  ].join('\n');

const comments = [];
const unplaced = [];
for (const f of r.findings) {
  const at = locate(f);
  if (at) comments.push({ path: `app/${at.file}`, line: at.line, side: at.side, body: commentBody(f) });
  else unplaced.push(f);
}

const verdict = r.parseError
  ? '⚠️ **The reply was not valid JSON: not blocking.**'
  : r.block
    ? `🔴 **Blocking: ${r.findings.length} issue${r.findings.length === 1 ? '' : 's'} against the contract**${WARN ? ' (warn mode: not failing the job)' : ''}`
    : '✅ **No blocking issue found against the contract.**';
const stats = `\`${r.model}\` · ${(r.usage.ms / 1000).toFixed(1)} s · ${r.usage.inTok} + ${r.usage.outTok} tokens`;
const extra = unplaced.length
  ? '\n\nFindings whose quote is not a changed line:\n\n' +
    unplaced.map((f) => `- ${commentBody(f).replace(/\n+/g, ' ')}\n  > \`${norm(f.quote)}\``).join('\n')
  : '';
const where = comments.length ? `\n\nSee the ${comments.length === 1 ? 'comment' : 'comments'} on the changed lines.` : '';

done(`${verdict}\n\n${stats}${where}${extra}`, comments, r.block && !r.parseError ? 1 : 0);
