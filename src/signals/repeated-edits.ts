import { Session, SignalResult } from '../types';
import { WEIGHT_REPEATED_EDITS, REPEAT_EDIT_THRESHOLD, REPEAT_EDIT_PENALTY } from '../utils/constants';

export function analyzeRepeatedEdits(session: Session): SignalResult {
  if (session.steps.length === 0) {
    return {
      name: 'Repeated Edits',
      score: 100,
      weight: WEIGHT_REPEATED_EDITS,
      details: 'No steps recorded yet.',
    };
  }

  // Count how many steps modified each file
  const fileEditCounts = new Map<string, number>();
  for (const step of session.steps) {
    for (const file of step.filesChanged) {
      fileEditCounts.set(file.path, (fileEditCounts.get(file.path) || 0) + 1);
    }
  }

  // Find files exceeding threshold
  const repeatedFiles: string[] = [];
  for (const [path, count] of fileEditCounts) {
    if (count > REPEAT_EDIT_THRESHOLD) {
      repeatedFiles.push(`${path} (${count} edits)`);
    }
  }

  const score = Math.max(0, 100 - REPEAT_EDIT_PENALTY * repeatedFiles.length);

  let details: string;
  if (repeatedFiles.length === 0) {
    details = 'No files edited excessively.';
  } else {
    details = `${repeatedFiles.length} file(s) edited more than ${REPEAT_EDIT_THRESHOLD} times.`;
  }

  return {
    name: 'Repeated Edits',
    score,
    weight: WEIGHT_REPEATED_EDITS,
    details,
    affectedFiles: repeatedFiles.length > 0 ? repeatedFiles : undefined,
  };
}
