import { Session, SignalResult } from '../types';
import { WEIGHT_CONTEXT_COMPLEXITY } from '../utils/constants';

export function analyzeContextComplexity(session: Session): SignalResult {
  if (session.steps.length === 0) {
    return {
      name: 'Context Complexity',
      score: 100,
      weight: WEIGHT_CONTEXT_COMPLEXITY,
      details: 'No steps recorded yet.',
    };
  }

  // Collect all unique file paths across all steps
  const allFiles = new Set<string>();
  for (const step of session.steps) {
    for (const file of step.filesChanged) {
      allFiles.add(file.path);
    }
  }

  // Count unique top-level directories as proxy for "modules"
  const topDirs = new Set<string>();
  for (const filePath of allFiles) {
    const parts = filePath.split('/');
    if (parts.length > 1) {
      topDirs.add(parts[0]);
    } else {
      topDirs.add('(root)');
    }
  }

  const dirCount = topDirs.size;
  const fileCount = allFiles.size;

  // Score based on directory spread
  let dirScore: number;
  if (dirCount <= 4) dirScore = 100;
  else if (dirCount <= 9) dirScore = 75;
  else if (dirCount <= 14) dirScore = 50;
  else if (dirCount <= 19) dirScore = 25;
  else dirScore = 0;

  // Additional penalty for high file count
  let filePenalty = 0;
  if (fileCount > 30) {
    filePenalty = Math.floor((fileCount - 30) / 10) * 10;
  }

  const score = Math.max(0, dirScore - filePenalty);

  const details = `${fileCount} unique file(s) across ${dirCount} module(s).`;

  return {
    name: 'Context Complexity',
    score,
    weight: WEIGHT_CONTEXT_COMPLEXITY,
    details,
  };
}
