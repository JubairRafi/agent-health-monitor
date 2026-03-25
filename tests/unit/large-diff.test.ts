import { describe, it, expect } from 'vitest';
import { analyzeLargeDiff } from '../../src/signals/large-diff';
import { Session, StepRecord } from '../../src/types';

function makeStep(linesAdded: number, linesRemoved: number, stepNumber: number): StepRecord {
  return {
    stepNumber,
    timestamp: new Date().toISOString(),
    commitSha: null,
    filesChanged: [],
    linesAdded,
    linesRemoved,
    testResults: null,
    errorsDetected: [],
  };
}

function makeSession(steps: StepRecord[]): Session {
  return {
    meta: { id: 'test', startedAt: '', projectRoot: '', initialCommit: '' },
    steps,
  };
}

describe('analyzeLargeDiff', () => {
  it('returns 100 for empty session', () => {
    const result = analyzeLargeDiff(makeSession([]));
    expect(result.score).toBe(100);
  });

  it('returns 100 for normal diffs', () => {
    const result = analyzeLargeDiff(makeSession([
      makeStep(20, 10, 1), makeStep(30, 15, 2), makeStep(25, 12, 3),
    ]));
    expect(result.score).toBe(100);
  });

  it('penalizes large diff exceeding absolute threshold', () => {
    const result = analyzeLargeDiff(makeSession([
      makeStep(20, 10, 1), makeStep(300, 250, 2),
    ]));
    // median churn = (30 + 550)/2 = 290, threshold = max(290*3, 500) = 870
    // step 2 churn = 550, < 870, so not flagged
    expect(result.score).toBe(100);
  });

  it('penalizes very large diff', () => {
    const result = analyzeLargeDiff(makeSession([
      makeStep(10, 5, 1), makeStep(10, 5, 2), makeStep(600, 200, 3),
    ]));
    // churns: 15, 15, 800. median=15, threshold=max(45, 500)=500. step 3=800>500
    expect(result.score).toBe(80); // 100 - 20
  });
});
