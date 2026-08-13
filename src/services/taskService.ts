import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import type { Task, TaskInput } from '../types/task';
import {
  getTasksForUser,
  softDeleteTask,
  upsertTask,
} from './database';
import { syncTasks } from './sync/syncEngine';
import {
  cancelTaskReminder,
  scheduleTaskReminder,
} from './notifications/reminderService';
import NetInfo from '@react-native-community/netinfo';

function nowIso() {
  return new Date().toISOString();
}

async function syncInBackground(userId: string) {
  try {
    const net = await NetInfo.fetch();
    if (!net.isConnected) {
      return;
    }
    await syncTasks(userId);
  } catch {
    // offline / firestore errors are fine; row stays pending
  }
}

export async function loadLocalTasks(userId: string) {
  return getTasksForUser(userId);
}

export async function createTask(userId: string, input: TaskInput) {
  const stamp = nowIso();
  const task: Task = {
    id: uuidv4(),
    userId,
    title: input.title.trim(),
    description: (input.description || '').trim(),
    completed: false,
    dueAt: input.dueAt ?? null,
    reminderAt: input.reminderAt ?? null,
    createdAt: stamp,
    updatedAt: stamp,
    deleted: false,
    syncStatus: 'pending',
  };

  await upsertTask(task);
  await scheduleTaskReminder(task);
  syncInBackground(userId);
  return task;
}

export async function updateTask(
  existing: Task,
  input: Partial<TaskInput> & { completed?: boolean },
) {
  const task: Task = {
    ...existing,
    title: input.title !== undefined ? input.title.trim() : existing.title,
    description:
      input.description !== undefined
        ? input.description.trim()
        : existing.description,
    completed:
      input.completed !== undefined ? input.completed : existing.completed,
    dueAt: input.dueAt !== undefined ? input.dueAt : existing.dueAt,
    reminderAt:
      input.reminderAt !== undefined ? input.reminderAt : existing.reminderAt,
    updatedAt: nowIso(),
    syncStatus: 'pending',
  };

  await upsertTask(task);

  if (task.completed || !task.reminderAt) {
    await cancelTaskReminder(task.id);
  } else {
    await scheduleTaskReminder(task);
  }

  syncInBackground(task.userId);
  return task;
}

export async function deleteTask(task: Task) {
  const updatedAt = nowIso();
  await softDeleteTask(task.id, updatedAt);
  await cancelTaskReminder(task.id);
  syncInBackground(task.userId);
  return { ...task, deleted: true, updatedAt, syncStatus: 'pending' as const };
}

export async function syncUserTasks(userId: string) {
  return syncTasks(userId);
}
