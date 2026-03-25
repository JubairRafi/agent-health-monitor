import { loadSession, saveSession, addStep } from '../core/session';
import { getCurrentHead, getDiffStats } from '../core/git-analyzer';
import { StepRecord, TestResults } from '../types';
import { printSuccess, printError } from '../utils/formatting';

interface LogStepOptions {
  project: string;
  testPassed?: number;
  testFailed?: number;
  testSkipped?: number;
  message?: string;
}

export async function logStepCommand(options: LogStepOptions): Promise<void> {
  const projectRoot = options.project;

  let session;
  try {
    session = await loadSession(projectRoot);
  } catch {
    printError('No active session. Run "am init" first.');
    process.exit(1);
  }

  const lastCommit = session.steps.length > 0
    ? session.steps[session.steps.length - 1].commitSha
    : session.meta.initialCommit;

  const currentHead = await getCurrentHead(projectRoot);
  const filesChanged = await getDiffStats(projectRoot, lastCommit);

  const totalAdded = filesChanged.reduce((sum, f) => sum + f.linesAdded, 0);
  const totalRemoved = filesChanged.reduce((sum, f) => sum + f.linesRemoved, 0);

  let testResults: TestResults | null = null;
  if (options.testPassed !== undefined || options.testFailed !== undefined) {
    const passed = options.testPassed ?? 0;
    const failed = options.testFailed ?? 0;
    const skipped = options.testSkipped ?? 0;
    testResults = { passed, failed, skipped, total: passed + failed + skipped };
  }

  const step: StepRecord = {
    stepNumber: session.steps.length + 1,
    timestamp: new Date().toISOString(),
    commitSha: currentHead,
    filesChanged,
    linesAdded: totalAdded,
    linesRemoved: totalRemoved,
    testResults,
    errorsDetected: [],
    message: options.message,
  };

  const updated = addStep(session, step);
  await saveSession(projectRoot, updated);

  printSuccess(`Step #${step.stepNumber} logged. Files changed: ${filesChanged.length}, +${totalAdded}/-${totalRemoved} lines.`);
}
