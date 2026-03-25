import { Session, SignalResult } from '../types';
import { WEIGHT_HALLUCINATED_IMPORTS, HALLUCINATED_IMPORT_PENALTY } from '../utils/constants';
import { validateImports } from '../core/import-validator';

export async function analyzeHallucinatedImports(
  session: Session,
  projectRoot: string
): Promise<SignalResult> {
  if (session.steps.length === 0) {
    return {
      name: 'Hallucinated Imports',
      score: 100,
      weight: WEIGHT_HALLUCINATED_IMPORTS,
      details: 'No steps recorded yet.',
    };
  }

  // Gather files from the most recent step
  const lastStep = session.steps[session.steps.length - 1];
  const importableExtensions = ['.js', '.ts', '.jsx', '.tsx', '.py', '.go'];
  const filesToCheck = lastStep.filesChanged
    .map(f => f.path)
    .filter(p => importableExtensions.some(ext => p.endsWith(ext)));

  if (filesToCheck.length === 0) {
    return {
      name: 'Hallucinated Imports',
      score: 100,
      weight: WEIGHT_HALLUCINATED_IMPORTS,
      details: 'No importable files in last step.',
    };
  }

  const results = await validateImports(filesToCheck, projectRoot);
  const filesWithBadImports = results.filter(r => r.unresolvedImports.length > 0);

  const score = Math.max(0, 100 - HALLUCINATED_IMPORT_PENALTY * filesWithBadImports.length);

  const affectedFiles = filesWithBadImports.flatMap(r =>
    r.unresolvedImports.map(i => `${r.filePath}:${i.line} → ${i.module}`)
  );

  let details: string;
  if (filesWithBadImports.length === 0) {
    details = 'All imports resolved successfully.';
  } else {
    const totalBad = filesWithBadImports.reduce((sum, r) => sum + r.unresolvedImports.length, 0);
    details = `${totalBad} unresolved import(s) in ${filesWithBadImports.length} file(s).`;
  }

  return {
    name: 'Hallucinated Imports',
    score,
    weight: WEIGHT_HALLUCINATED_IMPORTS,
    details,
    affectedFiles: affectedFiles.length > 0 ? affectedFiles : undefined,
  };
}
