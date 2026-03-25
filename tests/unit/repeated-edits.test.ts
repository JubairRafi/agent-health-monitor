import { describe, it, expect } from 'vitest';
import { analyzeRepeatedEdits } from '../../src/signals/repeated-edits';
import { Session } from '../../src/types';

function makeSession(fileEdits: Record<string, number>): Session {
  const steps = [];
  let stepNum = 1;

  // Create steps that produce the desired edit counts
  for (const [filePath, count] of Object.entries(fileEdits)) {
    for (let i = 0; i < count; i++) {
      steps.push({
        stepNumber: stepNum++,
        timestamp: new Date().toISOString(),
        commitSha: null,
        filesChanged: [{ path: filePath, linesAdded: 5, linesRemoved: 2, changeType: 'modified' as const }],
        linesAdded: 5,
        linesRemoved: 2,
        testResults: null,
        errorsDetected: [],
      });
    }
  }

  return {
    meta: { id: 'test', startedAt: new Date().toISOString(), projectRoot: '/tmp', initialCommit: 'abc123' },
    steps,
  };
}

describe('analyzeRepeatedEdits', () => {
  it('returns 100 for empty session', () => {
    const session: Session = {
      meta: { id: 'test', startedAt: '', projectRoot: '', initialCommit: '' },
      steps: [],
    };
    const result = analyzeRepeatedEdits(session);
    expect(result.score).toBe(100);
  });

  it('returns 100 when no file exceeds threshold', () => {
    const result = analyzeRepeatedEdits(makeSession({ 'src/a.ts': 2, 'src/b.ts': 3 }));
    expect(result.score).toBe(100);
  });

  it('penalizes files exceeding threshold', () => {
    const result = analyzeRepeatedEdits(makeSession({ 'src/a.ts': 5 }));
    expect(result.score).toBe(85); // 100 - 15
    expect(result.affectedFiles).toHaveLength(1);
  });

  it('penalizes multiple repeated files', () => {
    const result = analyzeRepeatedEdits(makeSession({ 'src/a.ts': 5, 'src/b.ts': 6 }));
    expect(result.score).toBe(70); // 100 - 15*2
  });

  it('floors at 0', () => {
    const files: Record<string, number> = {};
    for (let i = 0; i < 10; i++) files[`file${i}.ts`] = 10;
    const result = analyzeRepeatedEdits(makeSession(files));
    expect(result.score).toBe(0);
  });
});
