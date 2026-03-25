export interface SessionMeta {
  id: string;
  startedAt: string;
  projectRoot: string;
  initialCommit: string;
}

export interface FileChange {
  path: string;
  linesAdded: number;
  linesRemoved: number;
  changeType: 'added' | 'modified' | 'deleted' | 'renamed';
}

export interface TestResults {
  passed: number;
  failed: number;
  skipped: number;
  total: number;
}

export interface StepRecord {
  stepNumber: number;
  timestamp: string;
  commitSha: string | null;
  filesChanged: FileChange[];
  linesAdded: number;
  linesRemoved: number;
  testResults: TestResults | null;
  errorsDetected: string[];
  message?: string;
}

export interface Session {
  meta: SessionMeta;
  steps: StepRecord[];
}

export interface SignalResult {
  name: string;
  score: number;
  weight: number;
  details: string;
  affectedFiles?: string[];
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface HealthReport {
  overallScore: number;
  riskLevel: RiskLevel;
  signals: SignalResult[];
  generatedAt: string;
  stepCount: number;
}

export interface ImportStatement {
  module: string;
  line: number;
  filePath: string;
}

export interface ImportValidationResult {
  filePath: string;
  unresolvedImports: ImportStatement[];
}
