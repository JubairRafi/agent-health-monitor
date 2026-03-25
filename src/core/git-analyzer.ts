import simpleGit, { SimpleGit } from 'simple-git';
import { FileChange } from '../types';

function getGit(projectRoot: string): SimpleGit {
  return simpleGit(projectRoot);
}

export async function isGitRepo(projectRoot: string): Promise<boolean> {
  try {
    const git = getGit(projectRoot);
    await git.revparse(['--is-inside-work-tree']);
    return true;
  } catch {
    return false;
  }
}

export async function getCurrentHead(projectRoot: string): Promise<string> {
  const git = getGit(projectRoot);
  const head = await git.revparse(['HEAD']);
  return head.trim();
}

export async function getDiffStats(
  projectRoot: string,
  fromSha: string | null
): Promise<FileChange[]> {
  const git = getGit(projectRoot);

  let diffArgs: string[];
  if (fromSha) {
    diffArgs = ['--numstat', fromSha, 'HEAD'];
  } else {
    diffArgs = ['--numstat', 'HEAD'];
  }

  let diffOutput: string;
  try {
    diffOutput = await git.diff(diffArgs);
  } catch {
    return [];
  }

  if (!diffOutput.trim()) {
    return [];
  }

  const changes: FileChange[] = [];
  const lines = diffOutput.trim().split('\n');

  for (const line of lines) {
    const parts = line.split('\t');
    if (parts.length < 3) continue;

    const added = parts[0] === '-' ? 0 : parseInt(parts[0], 10);
    const removed = parts[1] === '-' ? 0 : parseInt(parts[1], 10);
    const filePath = parts[2];

    changes.push({
      path: filePath,
      linesAdded: isNaN(added) ? 0 : added,
      linesRemoved: isNaN(removed) ? 0 : removed,
      changeType: 'modified',
    });
  }

  return changes;
}
