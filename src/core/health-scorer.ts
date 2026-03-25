import { Session, HealthReport, RiskLevel } from '../types';
import { RISK_LOW_MIN, RISK_MEDIUM_MIN, RISK_HIGH_MIN } from '../utils/constants';
import { analyzeRepeatedEdits } from '../signals/repeated-edits';
import { analyzeRegressionRisk } from '../signals/regression-risk';
import { analyzeLargeDiff } from '../signals/large-diff';
import { analyzeHallucinatedImports } from '../signals/hallucinated-imports';
import { analyzeContextComplexity } from '../signals/context-complexity';

function toRiskLevel(score: number): RiskLevel {
  if (score >= RISK_LOW_MIN) return 'LOW';
  if (score >= RISK_MEDIUM_MIN) return 'MEDIUM';
  if (score >= RISK_HIGH_MIN) return 'HIGH';
  return 'CRITICAL';
}

export async function computeHealth(
  session: Session,
  projectRoot: string
): Promise<HealthReport> {
  const signals = [
    analyzeRepeatedEdits(session),
    analyzeRegressionRisk(session),
    analyzeLargeDiff(session),
    await analyzeHallucinatedImports(session, projectRoot),
    analyzeContextComplexity(session),
  ];

  const overallScore = Math.round(
    signals.reduce((sum, s) => sum + s.score * s.weight, 0)
  );

  return {
    overallScore,
    riskLevel: toRiskLevel(overallScore),
    signals,
    generatedAt: new Date().toISOString(),
    stepCount: session.steps.length,
  };
}
