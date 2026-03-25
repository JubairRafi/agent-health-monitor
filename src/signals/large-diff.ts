import { Session, SignalResult } from '../types';
import {
  WEIGHT_LARGE_DIFF,
  LARGE_DIFF_MEDIAN_MULTIPLIER,
  LARGE_DIFF_ABSOLUTE_THRESHOLD,
  LARGE_DIFF_PENALTY,
} from '../utils/constants';

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

export function analyzeLargeDiff(session: Session): SignalResult {
  if (session.steps.length === 0) {
    return {
      name: 'Large Diff',
      score: 100,
      weight: WEIGHT_LARGE_DIFF,
      details: 'No steps recorded yet.',
    };
  }

  const churns = session.steps.map(s => s.linesAdded + s.linesRemoved);
  const medianChurn = median(churns);
  const threshold = Math.max(
    medianChurn * LARGE_DIFF_MEDIAN_MULTIPLIER,
    LARGE_DIFF_ABSOLUTE_THRESHOLD
  );

  let flaggedCount = 0;
  const flaggedSteps: string[] = [];

  for (let i = 0; i < session.steps.length; i++) {
    const churn = churns[i];
    if (churn > threshold) {
      flaggedCount++;
      flaggedSteps.push(`Step #${session.steps[i].stepNumber} (${churn} lines)`);
    }
  }

  const score = Math.max(0, 100 - LARGE_DIFF_PENALTY * flaggedCount);

  let details: string;
  if (flaggedCount === 0) {
    details = `All diffs within normal range (median: ${Math.round(medianChurn)} lines).`;
  } else {
    details = `${flaggedCount} step(s) with unusually large diffs (threshold: ${Math.round(threshold)} lines).`;
  }

  return {
    name: 'Large Diff',
    score,
    weight: WEIGHT_LARGE_DIFF,
    details,
    affectedFiles: flaggedSteps.length > 0 ? flaggedSteps : undefined,
  };
}
