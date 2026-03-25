import { initSession, sessionExists } from '../core/session';
import { isGitRepo } from '../core/git-analyzer';
import { printSuccess, printError } from '../utils/formatting';

interface StartOptions {
  project: string;
  force?: boolean;
}

export async function startCommand(options: StartOptions): Promise<void> {
  const projectRoot = options.project;

  if (!(await isGitRepo(projectRoot))) {
    printError('Not a git repository. am requires git.');
    process.exit(1);
  }

  if (await sessionExists(projectRoot)) {
    if (!options.force) {
      printError('Session already exists. Use --force to overwrite.');
      process.exit(2);
    }
  }

  const session = await initSession(projectRoot);
  printSuccess(`Session started: ${session.meta.id}`);
  printSuccess(`Tracking project: ${projectRoot}`);
}
