import { open, QuickSQLiteConnection } from 'react-native-quick-sqlite';
import type { SyncStatus, Task } from '../../types/task';

const DB_NAME = 'taskflow.db';

let connection: QuickSQLiteConnection | null = null;

function getDb() {
  if (!connection) {
    connection = open({ name: DB_NAME });
  }
  return connection;
}

export async function initDatabase() {
  const db = getDb();
  await db.executeAsync(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      completed INTEGER NOT NULL DEFAULT 0,
      due_at TEXT,
      reminder_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0,
      sync_status TEXT NOT NULL DEFAULT 'pending'
    );
  `);

  await db.executeAsync(`
    CREATE INDEX IF NOT EXISTS idx_tasks_user
    ON tasks(user_id, deleted, updated_at);
  `);
}

function mapRow(row: Record<string, any>): Task {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description ?? '',
    completed: !!row.completed,
    dueAt: row.due_at ?? null,
    reminderAt: row.reminder_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deleted: !!row.deleted,
    syncStatus: row.sync_status as SyncStatus,
  };
}

export async function getTasksForUser(userId: string): Promise<Task[]> {
  const result = await getDb().executeAsync(
    `SELECT * FROM tasks
     WHERE user_id = ? AND deleted = 0
     ORDER BY completed ASC, updated_at DESC`,
    [userId],
  );

  const rows = result.rows?._array ?? [];
  return rows.map(mapRow);
}

export async function getTaskById(id: string): Promise<Task | null> {
  const result = await getDb().executeAsync(
    `SELECT * FROM tasks WHERE id = ? LIMIT 1`,
    [id],
  );
  const row = result.rows?._array?.[0];
  return row ? mapRow(row) : null;
}

export async function upsertTask(task: Task) {
  await getDb().executeAsync(
    `INSERT OR REPLACE INTO tasks (
      id, user_id, title, description, completed, due_at, reminder_at,
      created_at, updated_at, deleted, sync_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      task.id,
      task.userId,
      task.title,
      task.description,
      task.completed ? 1 : 0,
      task.dueAt,
      task.reminderAt,
      task.createdAt,
      task.updatedAt,
      task.deleted ? 1 : 0,
      task.syncStatus,
    ],
  );
}

export async function softDeleteTask(id: string, updatedAt: string) {
  await getDb().executeAsync(
    `UPDATE tasks
     SET deleted = 1, sync_status = 'pending', updated_at = ?
     WHERE id = ?`,
    [updatedAt, id],
  );
}

export async function getPendingTasks(userId: string): Promise<Task[]> {
  const result = await getDb().executeAsync(
    `SELECT * FROM tasks
     WHERE user_id = ? AND sync_status = 'pending'
     ORDER BY updated_at ASC`,
    [userId],
  );
  return (result.rows?._array ?? []).map(mapRow);
}

export async function markTaskSynced(id: string) {
  await getDb().executeAsync(
    `UPDATE tasks SET sync_status = 'synced' WHERE id = ?`,
    [id],
  );
}

export async function markTaskSyncFailed(id: string) {
  await getDb().executeAsync(
    `UPDATE tasks SET sync_status = 'failed' WHERE id = ?`,
    [id],
  );
}

export async function clearUserTasks(userId: string) {
  await getDb().executeAsync(`DELETE FROM tasks WHERE user_id = ?`, [userId]);
}
