import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Task, TaskInput } from '../../types/task';
import * as taskService from '../../services/taskService';

type TasksState = {
  items: Task[];
  loading: boolean;
  syncing: boolean;
  error: string | null;
  lastSyncedAt: string | null;
};

const initialState: TasksState = {
  items: [],
  loading: false,
  syncing: false,
  error: null,
  lastSyncedAt: null,
};

export const fetchTasks = createAsyncThunk(
  'tasks/fetch',
  async (userId: string) => taskService.loadLocalTasks(userId),
);

export const addTask = createAsyncThunk(
  'tasks/add',
  async ({ userId, input }: { userId: string; input: TaskInput }) =>
    taskService.createTask(userId, input),
);

export const editTask = createAsyncThunk(
  'tasks/edit',
  async ({
    task,
    input,
  }: {
    task: Task;
    input: Partial<TaskInput> & { completed?: boolean };
  }) => taskService.updateTask(task, input),
);

export const removeTask = createAsyncThunk(
  'tasks/remove',
  async (task: Task) => {
    await taskService.deleteTask(task);
    return task.id;
  },
);

export const syncNow = createAsyncThunk(
  'tasks/sync',
  async (userId: string) => taskService.syncUserTasks(userId),
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearTasks(state) {
      state.items = [];
      state.error = null;
      state.lastSyncedAt = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTasks.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load tasks';
      })
      .addCase(addTask.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(editTask.fulfilled, (state, action) => {
        const idx = state.items.findIndex(t => t.id === action.payload.id);
        if (idx >= 0) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(removeTask.fulfilled, (state, action: PayloadAction<string>) => {
        state.items = state.items.filter(t => t.id !== action.payload);
      })
      .addCase(syncNow.pending, state => {
        state.syncing = true;
      })
      .addCase(syncNow.fulfilled, (state, action) => {
        state.syncing = false;
        state.items = action.payload;
        state.lastSyncedAt = new Date().toISOString();
      })
      .addCase(syncNow.rejected, (state, action) => {
        state.syncing = false;
        state.error = action.error.message || 'Sync failed';
      });
  },
});

export const { clearTasks } = tasksSlice.actions;
export default tasksSlice.reducer;
