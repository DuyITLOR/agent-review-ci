// Pure logic: no database, no HTTP. This is what unit tests are for.

// A mark out of 10: each constraint the TA upheld as a violation takes off the
// deduction the TA declared. The mark never goes below 0.
export function markFor(verdicts) {
  let lost = 0;
  for (const v of verdicts) {
    if (v.verdict === 'violation' && v.decision !== 'overturn') lost += v.deduction;
  }
  return Math.max(0, 10 - lost);
}

// What must go to the TA before publishing: every violation and every unsure.
export function needsReview(verdict) {
  return verdict === 'violation' || verdict === 'unsure';
}
