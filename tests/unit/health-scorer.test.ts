import { describe, it, expect } from 'vitest';
import { computeHealth } from '../../src/core/health-scorer';
import { Session } from '../../src/types';

describe('computeHealth', () => {
  it('returns score 100 for empty session', async () => {
    const session: Session = {
      meta: { id: 'test', startedAt: '', projectRoot: '/tmp/nonexistent', initialCommit: '' },
      steps: [],
    };
    const report = await computeHealth(session, '/tmp/nonexistent');
    expect(report.overallScore).toBe(100);
    expect(report.riskLevel).toBe('LOW');
    expect(report.signals).toHaveLength(5);
    expect(report.stepCount).toBe(0);
  });

  it('returns correct risk levels', async () => {
    // With an empty session all signals return 100
    const session: Session = {
      meta: { id: 'test', startedAt: '', projectRoot: '/tmp/nonexistent', initialCommit: '' },
      steps: [],
    };
    const report = await computeHealth(session, '/tmp/nonexistent');
    expect(report.riskLevel).toBe('LOW');
  });

  it('includes all 5 signals', async () => {
    const session: Session = {
      meta: { id: 'test', startedAt: '', projectRoot: '/tmp/nonexistent', initialCommit: '' },
      steps: [],
    };
    const report = await computeHealth(session, '/tmp/nonexistent');
    const names = report.signals.map(s => s.name);
    expect(names).toContain('Repeated Edits');
    expect(names).toContain('Regression Risk');
    expect(names).toContain('Large Diff');
    expect(names).toContain('Hallucinated Imports');
    expect(names).toContain('Context Complexity');
  });
});
