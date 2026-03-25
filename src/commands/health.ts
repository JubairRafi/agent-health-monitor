import { loadSession } from '../core/session';
import { computeHealth } from '../core/health-scorer';
import { printHealthReport, printError } from '../utils/formatting';

interface HealthOptions {
  project: string;
  json?: boolean;
}

export async function healthCommand(options: HealthOptions): Promise<void> {
  const projectRoot = options.project;

  let session;
  try {
    session = await loadSession(projectRoot);
  } catch {
    printError('No active session. Run "am init" first.');
    process.exit(1);
  }

  const report = await computeHealth(session, projectRoot);

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printHealthReport(report);
  }
}
