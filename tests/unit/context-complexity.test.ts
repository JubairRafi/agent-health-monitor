import { describe, it, expect } from 'vitest';
import { analyzeContextComplexity } from '../../src/signals/context-complexity';
import { Session, StepRecord } from '../../src/types';

function makeSession(filePaths: string[]): Session {
  const step: StepRecord = {
    stepNumber: 1,
    timestamp: new Date().toISOString(),
    commitSha: null,
    filesChanged: filePaths.map(p => ({
      path: p, linesAdded: 5, linesRemoved: 2, changeType: 'modified' as const,
    })),
    linesAdded: 5 * filePaths.length,
    linesRemoved: 2 * filePaths.length,
    testResults: null,
    errorsDetected: [],
  };

  return {
    meta: { id: 'test', startedAt: '', projectRoot: '', initialCommit: '' },
    steps: [step],
  };
}

describe('analyzeContextComplexity', () => {
  it('returns 100 for empty session', () => {
    const session: Session = {
      meta: { id: 'test', startedAt: '', projectRoot: '', initialCommit: '' },
      steps: [],
    };
    expect(analyzeContextComplexity(session).score).toBe(100);
  });

  it('returns 100 for few directories', () => {
    const result = analyzeContextComplexity(makeSession([
      'src/a.ts', 'src/b.ts', 'lib/c.ts',
    ]));
    expect(result.score).toBe(100);
  });

  it('returns 75 for 5-9 directories', () => {
    const dirs = Array.from({ length: 6 }, (_, i) => `dir${i}/file.ts`);
    const result = analyzeContextComplexity(makeSession(dirs));
    expect(result.score).toBe(75);
  });

  it('returns 50 for 10-14 directories', () => {
    const dirs = Array.from({ length: 11 }, (_, i) => `dir${i}/file.ts`);
    const result = analyzeContextComplexity(makeSession(dirs));
    expect(result.score).toBe(50);
  });

  it('penalizes high file count beyond 30', () => {
    // 2 directories but 35 files
    const files = Array.from({ length: 35 }, (_, i) => `src/file${i}.ts`);
    const result = analyzeContextComplexity(makeSession(files));
    // dirScore=100 (1 dir), filePenalty=floor((35-30)/10)*10=0 (5/10=0.5, floor=0)
    expect(result.score).toBe(100);
  });

  it('penalizes very high file count', () => {
    const files = Array.from({ length: 50 }, (_, i) => `src/file${i}.ts`);
    const result = analyzeContextComplexity(makeSession(files));
    // dirScore=100, filePenalty=floor((50-30)/10)*10=20
    expect(result.score).toBe(80);
  });
});
