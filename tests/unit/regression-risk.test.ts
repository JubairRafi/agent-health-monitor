import { describe, it, expect } from 'vitest';
import { analyzeRegressionRisk } from '../../src/signals/regression-risk';
import { Session, StepRecord } from '../../src/types';

function makeStep(failed: number, stepNumber: number): StepRecord {
  return {
    stepNumber,
    timestamp: new Date().toISOString(),
    commitSha: null,
    filesChanged: [],
    linesAdded: 0,
    linesRemoved: 0,
    testResults: { passed: 10, failed, skipped: 0, total: 10 + failed },
    errorsDetected: [],
  };
}

function makeSession(steps: StepRecord[]): Session {
  return {
    meta: { id: 'test', startedAt: '', projectRoot: '', initialCommit: '' },
    steps,
  };
}

describe('analyzeRegressionRisk', () => {
  it('returns 100 for no test data', () => {
    const result = analyzeRegressionRisk(makeSession([]));
    expect(result.score).toBe(100);
  });

  it('returns 100 for single step with tests', () => {
    const result = analyzeRegressionRisk(makeSession([makeStep(2, 1)]));
    expect(result.score).toBe(100);
  });

  it('returns 100 when failures decrease', () => {
    const result = analyzeRegressionRisk(makeSession([
      makeStep(5, 1), makeStep(3, 2), makeStep(1, 3),
    ]));
    expect(result.score).toBe(100);
  });

  it('penalizes increasing failures', () => {
    const result = analyzeRegressionRisk(makeSession([
      makeStep(1, 1), makeStep(3, 2), makeStep(5, 3),
    ]));
    expect(result.score).toBe(60); // 100 - 20*2
  });

  it('handles mixed trend', () => {
    const result = analyzeRegressionRisk(makeSession([
      makeStep(2, 1), makeStep(1, 2), makeStep(4, 3),
    ]));
    expect(result.score).toBe(80); // 100 - 20*1
  });
});
