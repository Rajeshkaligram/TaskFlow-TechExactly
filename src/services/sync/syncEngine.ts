import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { getFirestoreDb } from '../firebase';
import {
  getPendingTasks,
  markTaskSynced,
  markTaskSyncFailed,
  upsertTask,
  getTasksForUser,
} from '../database';
import type { Task } from '../../types/task';

function tasksCol(userId: string) {
  return collection(getFirestoreDb(), 'users', userId, 'tasks');
}

function toFirestorePayload(task: Task) {
  return {
    id: task.id,
    userId: task.userId,
    title: task.title,
    description: task.description,
    completed: task.completed,
    dueAt: task.dueAt,
    reminderAt: task.reminderAt,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    deleted: task.deleted,
  };
}

export async function pushPendingChanges(userId: string) {
  const pending = await getPendingTasks(userId);

  for (const task of pending) {
    try {
      const ref = doc(tasksCol(userId), task.id);

      if (task.deleted) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, toFirestorePayload(task), { merge: true });
      }

      await markTaskSynced(task.id);
    } catch {
      await markTaskSyncFailed(task.id);
    }
  }
}

export async function pullRemoteTasks(userId: string) {
  const snap = await getDocs(
    query(tasksCol(userId), where('deleted', '==', false)),
  );

  const local = await getTasksForUser(userId);
  const localMap = new Map(local.map(t => [t.id, t]));

  for (const docSnap of snap.docs) {
    const remote = docSnap.data() as Omit<Task, 'syncStatus'>;
    const existing = localMap.get(remote.id);

    // Local pending edits win until they sync
    if (existing?.syncStatus === 'pending') {
      continue;
    }

    if (
      !existing ||
      new Date(remote.updatedAt).getTime() >
        new Date(existing.updatedAt).getTime()
    ) {
      await upsertTask({
        ...remote,
        description: remote.description ?? '',
        dueAt: remote.dueAt ?? null,
        reminderAt: remote.reminderAt ?? null,
        deleted: !!remote.deleted,
        syncStatus: 'synced',
      });
    }
  }
}

export async function syncTasks(userId: string) {
  await pushPendingChanges(userId);
  await pullRemoteTasks(userId);
  return getTasksForUser(userId);
}
