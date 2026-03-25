import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { Session, StepRecord } from '../types';
import { SESSION_DIR, SESSION_FILE } from '../utils/constants';
import { getCurrentHead } from './git-analyzer';

function getSessionDir(projectRoot: string): string {
  return path.join(projectRoot, SESSION_DIR);
}

function getSessionPath(projectRoot: string): string {
  return path.join(projectRoot, SESSION_DIR, SESSION_FILE);
}

export async function sessionExists(projectRoot: string): Promise<boolean> {
  return fs.existsSync(getSessionPath(projectRoot));
}

export async function initSession(projectRoot: string): Promise<Session> {
  const sessionDir = getSessionDir(projectRoot);
  if (!fs.existsSync(sessionDir)) {
    fs.mkdirSync(sessionDir, { recursive: true });
  }

  const initialCommit = await getCurrentHead(projectRoot);

  const session: Session = {
    meta: {
      id: crypto.randomUUID(),
      startedAt: new Date().toISOString(),
      projectRoot: path.resolve(projectRoot),
      initialCommit,
    },
    steps: [],
  };

  await saveSession(projectRoot, session);
  return session;
}

export async function loadSession(projectRoot: string): Promise<Session> {
  const sessionPath = getSessionPath(projectRoot);
  if (!fs.existsSync(sessionPath)) {
    throw new Error(`No session found at ${sessionPath}`);
  }
  const data = fs.readFileSync(sessionPath, 'utf-8');
  return JSON.parse(data) as Session;
}

export async function saveSession(projectRoot: string, session: Session): Promise<void> {
  const sessionPath = getSessionPath(projectRoot);
  const tmpPath = sessionPath + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(session, null, 2), 'utf-8');
  fs.renameSync(tmpPath, sessionPath);
}

export function addStep(session: Session, step: StepRecord): Session {
  return {
    ...session,
    steps: [...session.steps, step],
  };
}
