import * as fs from 'fs';
import * as path from 'path';
import { sessionExists } from '../core/session';
import { SESSION_DIR } from '../utils/constants';
import { printSuccess, printError } from '../utils/formatting';

interface ResetOptions {
  project: string;
}

export async function resetCommand(options: ResetOptions): Promise<void> {
  const projectRoot = options.project;

  if (!(await sessionExists(projectRoot))) {
    printError('No active session to reset.');
    process.exit(1);
  }

  const sessionDir = path.join(projectRoot, SESSION_DIR);
  fs.rmSync(sessionDir, { recursive: true, force: true });

  printSuccess('Session cleared. Run "am init" to start a new one.');
}
