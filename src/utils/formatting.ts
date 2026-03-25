import chalk from 'chalk';
import { HealthReport, RiskLevel, SignalResult } from '../types';

export function printSuccess(msg: string): void {
  console.log(chalk.green('✓ ') + msg);
}

export function printWarning(msg: string): void {
  console.log(chalk.yellow('⚠ ') + msg);
}

export function printError(msg: string): void {
  console.log(chalk.red('✗ ') + msg);
}

function riskColor(level: RiskLevel): chalk.Chalk {
  switch (level) {
    case 'LOW': return chalk.green;
    case 'MEDIUM': return chalk.yellow;
    case 'HIGH': return chalk.red;
    case 'CRITICAL': return chalk.bgRed.white.bold;
  }
}

function scoreBar(score: number): string {
  const filled = Math.round(score / 10);
  const empty = 10 - filled;
  const bar = chalk.green('█'.repeat(filled)) + chalk.gray('░'.repeat(empty));
  return `[${bar}] ${score}/100`;
}

function signalIcon(score: number): string {
  if (score >= 75) return chalk.green('●');
  if (score >= 50) return chalk.yellow('●');
  if (score >= 25) return chalk.red('●');
  return chalk.bgRed.white('●');
}

export function printHealthReport(report: HealthReport): void {
  const color = riskColor(report.riskLevel);

  console.log('');
  console.log(chalk.bold('═══════════════════════════════════════'));
  console.log(chalk.bold('       Agent Health Report'));
  console.log(chalk.bold('═══════════════════════════════════════'));
  console.log('');
  console.log(`  Score: ${scoreBar(report.overallScore)}`);
  console.log(`  Risk:  ${color(report.riskLevel)}`);
  console.log(`  Steps: ${report.stepCount}`);
  console.log('');
  console.log(chalk.bold('── Signals ────────────────────────────'));
  console.log('');

  for (const signal of report.signals) {
    printSignal(signal);
  }

  console.log(chalk.bold('═══════════════════════════════════════'));

  if (report.riskLevel === 'HIGH' || report.riskLevel === 'CRITICAL') {
    console.log('');
    console.log(chalk.bold('Suggested Action:'));
    console.log(chalk.yellow('  Restart the agent with a summarized context.'));
    console.log(chalk.yellow('  Consider breaking the task into smaller steps.'));
    console.log('');
  }
}

function printSignal(signal: SignalResult): void {
  const icon = signalIcon(signal.score);
  const scoreStr = chalk.bold(`${signal.score}/100`);
  console.log(`  ${icon} ${signal.name} ${chalk.gray(`(weight: ${signal.weight})`)} — ${scoreStr}`);
  console.log(`    ${chalk.gray(signal.details)}`);

  if (signal.affectedFiles && signal.affectedFiles.length > 0) {
    for (const file of signal.affectedFiles.slice(0, 5)) {
      console.log(`    ${chalk.gray('→')} ${file}`);
    }
    if (signal.affectedFiles.length > 5) {
      console.log(`    ${chalk.gray(`... and ${signal.affectedFiles.length - 5} more`)}`);
    }
  }
  console.log('');
}
