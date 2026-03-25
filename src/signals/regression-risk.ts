import { Session, SignalResult } from '../types';
import { WEIGHT_REGRESSION_RISK, REGRESSION_PENALTY } from '../utils/constants';

export function analyzeRegressionRisk(session: Session): SignalResult {
  const stepsWithTests = session.steps.filter(s => s.testResults !== null);

  if (stepsWithTests.length < 2) {
    return {
      name: 'Regression Risk',
      score: 100,
      weight: WEIGHT_REGRESSION_RISK,
      details: stepsWithTests.length === 0
        ? 'No test results recorded.'
        : 'Only one step with test data — cannot detect trend.',
    };
  }

  let regressionCount = 0;
  for (let i = 1; i < stepsWithTests.length; i++) {
    const prev = stepsWithTests[i - 1].testResults!;
    const curr = stepsWithTests[i].testResults!;
    if (curr.failed > prev.failed) {
      regressionCount++;
    }
  }

  const score = Math.max(0, 100 - REGRESSION_PENALTY * regressionCount);

  let details: string;
  if (regressionCount === 0) {
    details = 'Test failures are stable or decreasing.';
  } else {
    details = `Test failures increased in ${regressionCount} step(s).`;
  }

  return {
    name: 'Regression Risk',
    score,
    weight: WEIGHT_REGRESSION_RISK,
    details,
  };
}
