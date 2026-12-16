import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const DB_PATH = process.env.TEAMDESK_DB || path.join(process.cwd(), 'data', 'teamdesk.db');
const SCHEMA_PATH = path.join(process.cwd(), 'lib', 'schema.sql');

let cached: Database.Database | null = null;

export function db(): Database.Database {
  if (cached) return cached;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const handle = new Database(DB_PATH);
  handle.pragma('journal_mode = WAL');
  handle.pragma('foreign_keys = ON');
  handle.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  cached = handle;
  return handle;
}

export type TeamRow = { id: string; name: string; created_at: number };
export type UserRow = {
  id: string;
  team_id: string;
  name: string;
  handle: string;
  role: 'leader' | 'member';
  pin_hash: string;
  created_at: number;
};
export type ProblemRow = {
  id: string;
  team_id: string;
  label: string;
  title: string;
  state: ProblemState;
  assignee_id: string | null;
  timer_started_at: number | null;
  elapsed_ms: number;
  created_at: number;
  updated_at: number;
  assignee_name?: string | null;
  note_count?: number;
};
export type ProblemState = 'todo' | 'working' | 'stuck' | 'review' | 'solved';
export type NoteRow = {
  id: string;
  problem_id: string;
  body: string;
  created_at: number;
  author_id: string;
  author_name: string;
};
export type EventRow = {
  id: string;
  action: string;
  detail: string;
  created_at: number;
  actor_name: string | null;
  problem_label: string | null;
};
