import { Command } from 'commander';
import { startCommand } from './commands/start';
import { logStepCommand } from './commands/log-step';
import { healthCommand } from './commands/health';
import { statusCommand } from './commands/status';
import { resetCommand } from './commands/reset';

const program = new Command();

program
  .name('am')
  .description('Detect AI coding agent session degradation')
  .version('0.1.0');

program
  .command('init')
  .description('Initialize a monitoring session in the current project')
  .option('-p, --project <path>', 'Path to project root', process.cwd())
  .option('-f, --force', 'Overwrite existing session')
  .action(startCommand);

program
  .command('log')
  .description('Record a development step')
  .option('-p, --project <path>', 'Path to project root', process.cwd())
  .option('--test-passed <n>', 'Number of tests passed', parseInt)
  .option('--test-failed <n>', 'Number of tests failed', parseInt)
  .option('--test-skipped <n>', 'Number of tests skipped', parseInt)
  .option('-m, --message <msg>', 'Optional note for this step')
  .action(logStepCommand);

program
  .command('health')
  .description('Run diagnostics and print health report')
  .option('-p, --project <path>', 'Path to project root', process.cwd())
  .option('--json', 'Output raw JSON')
  .action(healthCommand);

program
  .command('status')
  .description('Show current session info')
  .option('-p, --project <path>', 'Path to project root', process.cwd())
  .action(statusCommand);

program
  .command('reset')
  .description('Clear the current monitoring session')
  .option('-p, --project <path>', 'Path to project root', process.cwd())
  .action(resetCommand);

program.parse();
