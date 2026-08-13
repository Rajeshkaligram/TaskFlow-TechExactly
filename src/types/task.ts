export type SyncStatus = 'pending' | 'synced' | 'failed';

export type Task = {
  id: string;
  userId: string;
  title: string;
  description: string;
  completed: boolean;
  dueAt: string | null;
  reminderAt: string | null;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  syncStatus: SyncStatus;
};

export type TaskInput = {
  title: string;
  description?: string;
  dueAt?: string | null;
  reminderAt?: string | null;
  completed?: boolean;
};
