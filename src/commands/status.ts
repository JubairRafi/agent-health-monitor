import { loadSession, sessionExists } from '../core/session';
import { printError } from '../utils/formatting';
import chalk from 'chalk';

interface StatusOptions {
  project: string;
}

export async function statusCommand(options: StatusOptions): Promise<void> {
  const projectRoot = options.project;

  if (!(await sessionExists(projectRoot))) {
    printError('No active session. Run "am init" to start one.');
    process.exit(1);
  }

  const session = await loadSession(projectRoot);
  const { meta, steps } = session;

  const startedAt = new Date(meta.startedAt).toLocaleString();
  const lastStep = steps.length > 0
    ? new Date(steps[steps.length - 1].timestamp).toLocaleString()
    : 'none';

  console.log('');
  console.log(chalk.bold('Session Status'));
  console.log(chalk.gray('─────────────────────────────────'));
  console.log(`  ID:         ${chalk.cyan(meta.id)}`);
  console.log(`  Started:    ${startedAt}`);
  console.log(`  Steps:      ${chalk.bold(String(steps.length))}`);
  console.log(`  Last step:  ${lastStep}`);
  console.log(`  Project:    ${meta.projectRoot}`);
  console.log('');
}
